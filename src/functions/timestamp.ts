export const getCurrentTimestampPlusSomeMinutes = (minutes: number): number => {
  // Get the current date and time
  const now = new Date();

  // Add 5 minutes (5 minutes * 60 seconds * 1000 milliseconds)
  now.setTime(now.getTime() + minutes * 60 * 1000);

  // Convert to UNIX timestamp and return
  return Math.floor(now.getTime() / 1000);
};
