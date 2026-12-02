import { Box } from "#components/Box";

export function App() {
  return (
    <Box
      inlineSize={300}
      blockSize="100px"
      padding="6xl"
      margin="auto"
      backgroundColor="blue-700"
    >
      <h1>
        Unocss Showcase. Run `npm storybook` to play around with components.
      </h1>
    </Box>
  );
}
