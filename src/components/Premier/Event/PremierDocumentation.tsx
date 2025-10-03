import { useEffect, useState, useCallback } from 'react';
import {
  CircularProgress,
  Alert,
  Typography,
  List,
  ListItemButton,
  Collapse,
  Box,
  LinearProgress,
  useTheme,
} from '@mui/material';
import ReactMarkdown, { Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSlug from 'rehype-slug';
import rehypeRaw from 'rehype-raw';
import { Address, zeroAddress } from 'viem';
import ExpandMore from '@mui/icons-material/ExpandMore';

interface PitchDeckProps {
  source: 'local' | 'github';
  premierAddress: Address | string;
}

interface TocItem {
  title: string;
  path: string;
  children?: TocItem[];
}

const markdownComponents: Components = {
  h1: ({ children }) => (
    <Typography variant="h3" gutterBottom>
      {children}
    </Typography>
  ),
  h2: ({ children }) => (
    <Typography variant="h4" gutterBottom>
      {children}
    </Typography>
  ),
  p: ({ children }) => (
    <Typography variant="body1" paragraph>
      {children}
    </Typography>
  ),
  img: ({ src, alt }) => (
    <img
      src={src}
      alt={alt}
      style={{ maxWidth: '900px', objectFit: 'contain' }} // Example sizes
    />
  ),
};

const PremierDocumentation = ({ source, premierAddress }: PitchDeckProps) => {
  const theme = useTheme();
  const [content, setContent] = useState<string | null>(null);
  const [toc, setToc] = useState<TocItem[]>([]);
  const [openFolders, setOpenFolders] = useState<{ [key: string]: boolean }>({});
  const [currentFile, setCurrentFile] = useState<string | null>(null);
  const [tocLoading, setTocLoading] = useState<boolean>(true);
  const [contentLoading, setContentLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [fileCache, setFileCache] = useState<{ [path: string]: string }>({});

  // Check for valid premierAddress
  if (
    !premierAddress ||
    premierAddress === zeroAddress ||
    (typeof premierAddress === 'string' && premierAddress.length === 0)
  ) {
    return <Alert severity="info">Invalid Premier Address</Alert>;
  }

  // Define folder paths based on source
  const FOLDER = '/premier-markdown';
  const GITHUB_REPO = 'DJHellscream/apex-featured-premiers';
  const GITHUB_FOLDER_API = `https://api.github.com/repos/${GITHUB_REPO}/contents${FOLDER}`;
  const GITHUB_RAW = `https://raw.githubusercontent.com/${GITHUB_REPO}/main${FOLDER}`;

  const folderUrl = `${GITHUB_FOLDER_API}/${premierAddress}`;
  const summaryUrl = `${GITHUB_RAW}/${premierAddress}/SUMMARY.md`;

  // Toggle collapse for folders in the TOC
  const toggleFolder = (folder: string) => {
    setOpenFolders((prev) => ({ ...prev, [folder]: !prev[folder] }));
  };

  // Fetch and parse the ToC
  const fetchToc = useCallback(async () => {
    try {
      setTocLoading(true);
      setError(null);
      let parsedToc: TocItem[] = [];
      const newFileCache: { [path: string]: string } = {};

      // Step 1: Try to fetch SUMMARY.md
      const summaryResponse = await fetch(summaryUrl);
      if (summaryResponse.ok) {
        const summaryText = await summaryResponse.text();
        const lines = summaryText.split('\n');
        const stack: TocItem[] = [];

        lines.forEach((line) => {
          const match = line.match(/\*\s+\[([^\]]+)\]\(([^)]+)\)/);
          if (match) {
            const title = match[1];
            const path =
              source === 'local'
                ? `${FOLDER}/${premierAddress}/${match[2]}`
                : `${GITHUB_RAW}/${premierAddress}/${match[2]}`;
            const indentLevel = (line.match(/^\s+/) || [''])[0].length / 2;

            const newItem: TocItem = { title, path };

            if (indentLevel === 0) {
              parsedToc.push(newItem);
              stack.length = 0;
              stack.push(newItem);
            } else {
              while (stack.length > indentLevel) {
                stack.pop();
              }
              const parent = stack[stack.length - 1];
              if (parent) {
                if (!parent.children) parent.children = [];
                parent.children.push(newItem);
              }
              stack.push(newItem);
            }
          }
        });
      } else {
        // Step 2: If SUMMARY.md does not exist, fetch folder contents and list all .md files
        if (source === 'local') {
          // For local, assume that folderUrl returns a list of files (this might need custom handling)
          const files = await fetch(folderUrl);
          // This branch may need adjustments depending on how local files are served.
          const filePaths = Object.keys(files);
          parsedToc = filePaths.map((filePath) => ({
            title: filePath.split('/').pop()?.replace('.md', '') || '',
            path: filePath,
          }));
        } else {
          const folderResponse = await fetch(folderUrl);
          if (!folderResponse.ok) throw new Error('Failed to fetch folder contents');
          const files = await folderResponse.json();
          // Fetch and parse each markdown file for its title
          const unsortedToc = await Promise.all(
            files
              .filter((file: any) => file.name.endsWith('.md'))
              .map(async (file: any) => {
                const contentResponse = await fetch(file.download_url);
                const content = await contentResponse.text();
                const title = content.split('\n')[0].replace(/^#\s+/, '') || file.name.replace(/^\d+-|\.[^/.]+$/, ''); // Remove number prefix and extension

                // Extract the ordering number
                const orderNum = parseInt(file.name.match(/^(\d+)-/)?.[1] || '999');

                return {
                  title,
                  path: file.download_url,
                  order: orderNum,
                };
              }),
          );

          // Sort by the extracted order number
          parsedToc = unsortedToc.sort((a, b) => a.order - b.order);
        }
      }

      // Preload all markdown files and cache them to prevent flicker on switching
      await Promise.all(
        parsedToc.map(async (item) => {
          const resp = await fetch(item.path);
          if (resp.ok) {
            newFileCache[item.path] = await resp.text();
          }
          if (item.children) {
            await Promise.all(
              item.children.map(async (child) => {
                const respChild = await fetch(child.path);
                if (respChild.ok) {
                  newFileCache[child.path] = await respChild.text();
                }
              }),
            );
          }
        }),
      );

      setToc(parsedToc);
      setFileCache(newFileCache);
      const firstPath = parsedToc[0]?.path || '';
      setContent(newFileCache[firstPath] || '');
      setCurrentFile(firstPath);
    } catch (err) {
      console.error(err);
      setError('Failed to load ToC.');
    } finally {
      setTocLoading(false);
      setContentLoading(false);
    }
  }, [summaryUrl, folderUrl, source, premierAddress]);

  // Load markdown from cache (avoiding re-fetch)
  const loadMarkdown = useCallback(
    (fileUrl: string) => {
      if (!fileUrl || fileUrl === currentFile) return; // Do nothing if same file
      setContent(fileCache[fileUrl] || '');
      setCurrentFile(fileUrl);
    },
    [fileCache, currentFile],
  );

  useEffect(() => {
    fetchToc();
  }, [fetchToc]);

  // Render the layout consistently so the whole page doesn't flash on TOC clicks.
  return (
    <Box
      sx={{
        margin: 'auto',
        display: 'flex',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Sidebar TOC */}
      <Box
        sx={{
          width: '30%',
          borderRight: '1px solid #ccc',
          padding: '15px',
          overflowY: 'auto',
          scrollbarWidth: 'auto',
          scrollbarColor: `${theme.palette.primary.main} transparent`,
          height: '100%',
        }}
      >
        <Typography variant="h6">Table of Contents</Typography>
        {tocLoading ? (
          <LinearProgress />
        ) : (
          <List sx={{ backgroundColor: 'transparent' }}>
            {toc.map((item) => (
              <div key={item.title}>
                {item.children ? (
                  <>
                    <ListItemButton onClick={() => toggleFolder(item.title)} sx={{ justifyContent: 'space-between' }}>
                      {item.title}
                      <ExpandMore
                        sx={{
                          transform: openFolders[item.title] ? 'rotate(180deg)' : 'rotate(0)',
                          transition: 'transform 0.2s',
                        }}
                      />
                    </ListItemButton>
                    <Collapse in={openFolders[item.title]} timeout="auto">
                      <List sx={{ backgroundColor: 'transparent' }} component="div" disablePadding>
                        {item.children.map((subItem) => (
                          <ListItemButton
                            key={subItem.title}
                            onClick={() => loadMarkdown(subItem.path)}
                            style={{ paddingLeft: '25px' }}
                          >
                            {subItem.title}
                          </ListItemButton>
                        ))}
                      </List>
                    </Collapse>
                  </>
                ) : (
                  <ListItemButton onClick={() => loadMarkdown(item.path)}>{item.title}</ListItemButton>
                )}
              </div>
            ))}
          </List>
        )}
      </Box>

      {/* Main Content Area */}
      <Box
        sx={{
          width: '70%',
          padding: '20px',
          overflowX: 'auto',
          overflowY: 'auto',
          scrollbarWidth: 'auto',
          scrollbarColor: `${theme.palette.primary.main} transparent`,
          height: '100%',
        }}
      >
        {contentLoading && <CircularProgress size={40} style={{ position: 'absolute', top: '50%', left: '50%' }} />}
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[rehypeSlug, rehypeRaw]}
          components={markdownComponents}
        >
          {content}
        </ReactMarkdown>
      </Box>
    </Box>
  );
};

export default PremierDocumentation;
