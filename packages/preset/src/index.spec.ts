import { descriptors, theme } from "@unocss-box-component/defaults";
import { createGenerator } from "@unocss/core";
import { expect, it } from "vitest";

import { presetBoxComponent } from "./index.ts";

it("should generate correct CSS", async () => {
  const uno = await createGenerator({
    theme,
    presets: [
      presetBoxComponent({
        descriptors,
        components: ["Box"],
      }),
    ],
  });
  const output = await uno.generate(`
    <Box
      padding="xs"
      margin="auto"
      margin={0}
      paddingInline="xs"
      paddingInlineStart="xs"
      paddingInlineEnd="xs"
      paddingBlock="xs"
      paddingBlockStart="xs"
      paddingBlockEnd="xs"
      marginInline="xs"
      marginInlineStart="xs"
      marginInlineEnd="xs"
      marginBlock="xs"
      marginBlockStart="xs"
      marginBlockEnd="xs"
      md:paddingInline="md"
      md:marginBlock="md"
      blockSize="3rem"
      minBlockSize="3rem"
      maxBlockSize="3rem"
      inlineSize="100%"
      minInlineSize="100%"
      minInlineSize={100}
      maxInlineSize="3rem"
      md:blockSize="5.5rem"
      md:inlineSize="5.5rem"
      borderRadius="md"
      borderColor="info-dark"
      backgroundColor="info-main"
      xl:backgroundColor="info-dark"
      borderWidth={1}
      borderInlineWidth={1}
      borderInlineStartWidth={1}
      borderInlineEndWidth={1}
      position="absolute"
      inset="1rem"
      insetInline="1rem"
      insetBlockStart="1rem"
      insetBlockEnd="1rem"
      flex={1}
      flex="none"
      flexDirection="column"
      color="info-surface"
      md:color={condition ? "grey-100" : "grey-800"}
      display={layout === "contents" ? "contents" : undefined}
      overflow="hidden"
      overflowBlock="auto"
      overflowInline="visible"
    >
      Hello
    </Box>
  `);
  expect(output.css).toMatchInlineSnapshot(`
    "/* layer: default */
    .color__info-surface{color:var(--color__info-surface);}
    .background-color__info-main{background-color:var(--color__info-main);}
    .border-color__info-dark{border-color:var(--color__info-dark);}
    .margin__0{margin:0;}
    .margin__auto{margin:auto;}
    .margin-inline__xs{margin-inline:var(--space__xs);}
    .margin-inline-start__xs{margin-inline-start:var(--space__xs);}
    .margin-inline-end__xs{margin-inline-end:var(--space__xs);}
    .margin-block__xs{margin-block:var(--space__xs);}
    .margin-block-start__xs{margin-block-start:var(--space__xs);}
    .margin-block-end__xs{margin-block-end:var(--space__xs);}
    .padding__xs{padding:var(--space__xs);}
    .padding-inline__xs{padding-inline:var(--space__xs);}
    .padding-inline-start__xs{padding-inline-start:var(--space__xs);}
    .padding-inline-end__xs{padding-inline-end:var(--space__xs);}
    .padding-block__xs{padding-block:var(--space__xs);}
    .padding-block-start__xs{padding-block-start:var(--space__xs);}
    .padding-block-end__xs{padding-block-end:var(--space__xs);}
    .border-radius__md{border-radius:var(--border-radius__md);}
    .flex-direction__column{flex-direction:column;}
    .display__contents{display:contents;}
    .overflow__hidden{overflow:hidden;}
    .overflow-block__auto{overflow-y:auto;overflow-block:auto;}
    .overflow-inline__visible{overflow-x:visible;overflow-inline:visible;}
    .flex__1{flex:1;}
    .flex__none{flex:none;}
    .position__absolute{position:absolute;}
    .inline-size__100\\%{inline-size:100%;}
    .min-inline-size__100{min-inline-size:100px;}
    .min-inline-size__100\\%{min-inline-size:100%;}
    .max-inline-size__3rem{max-inline-size:3rem;}
    .block-size__3rem{block-size:3rem;}
    .min-block-size__3rem{min-block-size:3rem;}
    .max-block-size__3rem{max-block-size:3rem;}
    .inset__1rem{inset:1rem;}
    .inset-inline__1rem{inset-inline:1rem;}
    .inset-block-start__1rem{inset-block-start:1rem;}
    .inset-block-end__1rem{inset-block-end:1rem;}
    .border-width__1{border-width:1px;}
    .border-inline-width__1{border-inline-width:1px;}
    .border-inline-start-width__1{border-inline-start-width:1px;}
    .border-inline-end-width__1{border-inline-end-width:1px;}
    @media (min-width: 48em){
    .md\\:color__grey-100{color:var(--color__grey-100);}
    .md\\:color__grey-800{color:var(--color__grey-800);}
    .md\\:margin-block__md{margin-block:var(--space__md);}
    .md\\:padding-inline__md{padding-inline:var(--space__md);}
    .md\\:inline-size__5\\.5rem{inline-size:5.5rem;}
    .md\\:block-size__5\\.5rem{block-size:5.5rem;}
    }
    @media (min-width: 80em){
    .xl\\:background-color__info-dark{background-color:var(--color__info-dark);}
    }"
  `);
});

it("should generate correct CSS for grid properties", async () => {
  const uno = await createGenerator({
    theme,
    presets: [
      presetBoxComponent({
        descriptors,
        components: ["Box"],
      }),
    ],
  });
  const output = await uno.generate(`
    <Box>
      <div>
        <Box
          flex={1}
          display="grid"
          gridTemplateColumns={condition1 ? "200px minmax(900px, 1fr) 100px" : (condition2 || "repeat(3, 1fr)")}
          gridTemplateRows="repeat(10, 18rem)"
          gridAutoRows="1fr"
          gridColumn="1 / -1"
          gridColumn="1 / 1"
          gridRow={
            condition3 && "span 2"
          }
          color={getSpinnerColor({ variant, color })}
        >
          Hello
        </Box>
      </div>
    </Box>
  `);
  expect(output.css).toMatchInlineSnapshot(`
    "/* layer: default */
    .display__grid{display:grid;}
    .grid-template-columns__200px_minmax\\(900px\\,1fr\\)_100px{grid-template-columns:200px minmax(900px, 1fr) 100px;}
    .grid-template-columns__repeat\\(3\\,1fr\\){grid-template-columns:repeat(3, 1fr);}
    .grid-template-rows__repeat\\(10\\,18rem\\){grid-template-rows:repeat(10, 18rem);}
    .grid-auto-rows__1fr{grid-auto-rows:1fr;}
    .grid-column__1\\/-1{grid-column:1 / -1;}
    .grid-column__1\\/1{grid-column:1 / 1;}
    .grid-row__span_2{grid-row:span 2;}
    .flex__1{flex:1;}"
  `);
});

it("should generate safelist", async () => {
  const uno = await createGenerator({
    theme,
    presets: [
      presetBoxComponent({
        components: ["Box"],
        descriptors,
        safelist: [
          descriptors.display,
          descriptors.gaps,
          descriptors.alignItems,
          descriptors.alignSelfJustifySelf,
          descriptors.justifyContent,
          descriptors.alignContent,
          descriptors.colors,
          descriptors.flexDirection,
          descriptors.borderStyle,
          { ...descriptors.borderWidths, values: [0, 1] },
        ],
      }),
    ],
  });
  const output = await uno.generate(`
    <Box>
      Hello
    </Box>
  `);
  expect(output.css).toMatchInlineSnapshot(`
    "/* layer: default */
    .color__black{color:var(--color__black);}
    .color__blue-100{color:var(--color__blue-100);}
    .color__blue-200{color:var(--color__blue-200);}
    .color__blue-300{color:var(--color__blue-300);}
    .color__blue-400{color:var(--color__blue-400);}
    .color__blue-50{color:var(--color__blue-50);}
    .color__blue-500{color:var(--color__blue-500);}
    .color__blue-600{color:var(--color__blue-600);}
    .color__blue-700{color:var(--color__blue-700);}
    .color__blue-800{color:var(--color__blue-800);}
    .color__blue-900{color:var(--color__blue-900);}
    .color__blue-950{color:var(--color__blue-950);}
    .color__currentColor{color:currentColor;}
    .color__gray-100{color:var(--color__gray-100);}
    .color__gray-200{color:var(--color__gray-200);}
    .color__gray-300{color:var(--color__gray-300);}
    .color__gray-400{color:var(--color__gray-400);}
    .color__gray-50{color:var(--color__gray-50);}
    .color__gray-500{color:var(--color__gray-500);}
    .color__gray-600{color:var(--color__gray-600);}
    .color__gray-700{color:var(--color__gray-700);}
    .color__gray-800{color:var(--color__gray-800);}
    .color__gray-900{color:var(--color__gray-900);}
    .color__gray-950{color:var(--color__gray-950);}
    .color__green-100{color:var(--color__green-100);}
    .color__green-200{color:var(--color__green-200);}
    .color__green-300{color:var(--color__green-300);}
    .color__green-400{color:var(--color__green-400);}
    .color__green-50{color:var(--color__green-50);}
    .color__green-500{color:var(--color__green-500);}
    .color__green-600{color:var(--color__green-600);}
    .color__green-700{color:var(--color__green-700);}
    .color__green-800{color:var(--color__green-800);}
    .color__green-900{color:var(--color__green-900);}
    .color__green-950{color:var(--color__green-950);}
    .color__lilac-100{color:var(--color__lilac-100);}
    .color__lilac-200{color:var(--color__lilac-200);}
    .color__lilac-300{color:var(--color__lilac-300);}
    .color__lilac-400{color:var(--color__lilac-400);}
    .color__lilac-50{color:var(--color__lilac-50);}
    .color__lilac-500{color:var(--color__lilac-500);}
    .color__lilac-600{color:var(--color__lilac-600);}
    .color__lilac-700{color:var(--color__lilac-700);}
    .color__lilac-800{color:var(--color__lilac-800);}
    .color__lilac-900{color:var(--color__lilac-900);}
    .color__lilac-950{color:var(--color__lilac-950);}
    .color__orange-100{color:var(--color__orange-100);}
    .color__orange-200{color:var(--color__orange-200);}
    .color__orange-300{color:var(--color__orange-300);}
    .color__orange-400{color:var(--color__orange-400);}
    .color__orange-50{color:var(--color__orange-50);}
    .color__orange-500{color:var(--color__orange-500);}
    .color__orange-600{color:var(--color__orange-600);}
    .color__orange-700{color:var(--color__orange-700);}
    .color__orange-800{color:var(--color__orange-800);}
    .color__orange-900{color:var(--color__orange-900);}
    .color__orange-950{color:var(--color__orange-950);}
    .color__pink-100{color:var(--color__pink-100);}
    .color__pink-200{color:var(--color__pink-200);}
    .color__pink-300{color:var(--color__pink-300);}
    .color__pink-400{color:var(--color__pink-400);}
    .color__pink-50{color:var(--color__pink-50);}
    .color__pink-500{color:var(--color__pink-500);}
    .color__pink-600{color:var(--color__pink-600);}
    .color__pink-700{color:var(--color__pink-700);}
    .color__pink-800{color:var(--color__pink-800);}
    .color__pink-900{color:var(--color__pink-900);}
    .color__pink-950{color:var(--color__pink-950);}
    .color__purple-100{color:var(--color__purple-100);}
    .color__purple-200{color:var(--color__purple-200);}
    .color__purple-300{color:var(--color__purple-300);}
    .color__purple-400{color:var(--color__purple-400);}
    .color__purple-50{color:var(--color__purple-50);}
    .color__purple-500{color:var(--color__purple-500);}
    .color__purple-600{color:var(--color__purple-600);}
    .color__purple-700{color:var(--color__purple-700);}
    .color__purple-800{color:var(--color__purple-800);}
    .color__purple-900{color:var(--color__purple-900);}
    .color__purple-950{color:var(--color__purple-950);}
    .color__red-100{color:var(--color__red-100);}
    .color__red-200{color:var(--color__red-200);}
    .color__red-300{color:var(--color__red-300);}
    .color__red-400{color:var(--color__red-400);}
    .color__red-50{color:var(--color__red-50);}
    .color__red-500{color:var(--color__red-500);}
    .color__red-600{color:var(--color__red-600);}
    .color__red-700{color:var(--color__red-700);}
    .color__red-800{color:var(--color__red-800);}
    .color__red-900{color:var(--color__red-900);}
    .color__red-950{color:var(--color__red-950);}
    .color__teal-100{color:var(--color__teal-100);}
    .color__teal-200{color:var(--color__teal-200);}
    .color__teal-300{color:var(--color__teal-300);}
    .color__teal-400{color:var(--color__teal-400);}
    .color__teal-50{color:var(--color__teal-50);}
    .color__teal-500{color:var(--color__teal-500);}
    .color__teal-600{color:var(--color__teal-600);}
    .color__teal-700{color:var(--color__teal-700);}
    .color__teal-800{color:var(--color__teal-800);}
    .color__teal-900{color:var(--color__teal-900);}
    .color__teal-950{color:var(--color__teal-950);}
    .color__transparent{color:transparent;}
    .color__white{color:var(--color__white);}
    .color__yellow-100{color:var(--color__yellow-100);}
    .color__yellow-200{color:var(--color__yellow-200);}
    .color__yellow-300{color:var(--color__yellow-300);}
    .color__yellow-400{color:var(--color__yellow-400);}
    .color__yellow-50{color:var(--color__yellow-50);}
    .color__yellow-500{color:var(--color__yellow-500);}
    .color__yellow-600{color:var(--color__yellow-600);}
    .color__yellow-700{color:var(--color__yellow-700);}
    .color__yellow-800{color:var(--color__yellow-800);}
    .color__yellow-900{color:var(--color__yellow-900);}
    .color__yellow-950{color:var(--color__yellow-950);}
    .background-color__black{background-color:var(--color__black);}
    .background-color__blue-100{background-color:var(--color__blue-100);}
    .background-color__blue-200{background-color:var(--color__blue-200);}
    .background-color__blue-300{background-color:var(--color__blue-300);}
    .background-color__blue-400{background-color:var(--color__blue-400);}
    .background-color__blue-50{background-color:var(--color__blue-50);}
    .background-color__blue-500{background-color:var(--color__blue-500);}
    .background-color__blue-600{background-color:var(--color__blue-600);}
    .background-color__blue-700{background-color:var(--color__blue-700);}
    .background-color__blue-800{background-color:var(--color__blue-800);}
    .background-color__blue-900{background-color:var(--color__blue-900);}
    .background-color__blue-950{background-color:var(--color__blue-950);}
    .background-color__currentColor{background-color:currentColor;}
    .background-color__gray-100{background-color:var(--color__gray-100);}
    .background-color__gray-200{background-color:var(--color__gray-200);}
    .background-color__gray-300{background-color:var(--color__gray-300);}
    .background-color__gray-400{background-color:var(--color__gray-400);}
    .background-color__gray-50{background-color:var(--color__gray-50);}
    .background-color__gray-500{background-color:var(--color__gray-500);}
    .background-color__gray-600{background-color:var(--color__gray-600);}
    .background-color__gray-700{background-color:var(--color__gray-700);}
    .background-color__gray-800{background-color:var(--color__gray-800);}
    .background-color__gray-900{background-color:var(--color__gray-900);}
    .background-color__gray-950{background-color:var(--color__gray-950);}
    .background-color__green-100{background-color:var(--color__green-100);}
    .background-color__green-200{background-color:var(--color__green-200);}
    .background-color__green-300{background-color:var(--color__green-300);}
    .background-color__green-400{background-color:var(--color__green-400);}
    .background-color__green-50{background-color:var(--color__green-50);}
    .background-color__green-500{background-color:var(--color__green-500);}
    .background-color__green-600{background-color:var(--color__green-600);}
    .background-color__green-700{background-color:var(--color__green-700);}
    .background-color__green-800{background-color:var(--color__green-800);}
    .background-color__green-900{background-color:var(--color__green-900);}
    .background-color__green-950{background-color:var(--color__green-950);}
    .background-color__lilac-100{background-color:var(--color__lilac-100);}
    .background-color__lilac-200{background-color:var(--color__lilac-200);}
    .background-color__lilac-300{background-color:var(--color__lilac-300);}
    .background-color__lilac-400{background-color:var(--color__lilac-400);}
    .background-color__lilac-50{background-color:var(--color__lilac-50);}
    .background-color__lilac-500{background-color:var(--color__lilac-500);}
    .background-color__lilac-600{background-color:var(--color__lilac-600);}
    .background-color__lilac-700{background-color:var(--color__lilac-700);}
    .background-color__lilac-800{background-color:var(--color__lilac-800);}
    .background-color__lilac-900{background-color:var(--color__lilac-900);}
    .background-color__lilac-950{background-color:var(--color__lilac-950);}
    .background-color__orange-100{background-color:var(--color__orange-100);}
    .background-color__orange-200{background-color:var(--color__orange-200);}
    .background-color__orange-300{background-color:var(--color__orange-300);}
    .background-color__orange-400{background-color:var(--color__orange-400);}
    .background-color__orange-50{background-color:var(--color__orange-50);}
    .background-color__orange-500{background-color:var(--color__orange-500);}
    .background-color__orange-600{background-color:var(--color__orange-600);}
    .background-color__orange-700{background-color:var(--color__orange-700);}
    .background-color__orange-800{background-color:var(--color__orange-800);}
    .background-color__orange-900{background-color:var(--color__orange-900);}
    .background-color__orange-950{background-color:var(--color__orange-950);}
    .background-color__pink-100{background-color:var(--color__pink-100);}
    .background-color__pink-200{background-color:var(--color__pink-200);}
    .background-color__pink-300{background-color:var(--color__pink-300);}
    .background-color__pink-400{background-color:var(--color__pink-400);}
    .background-color__pink-50{background-color:var(--color__pink-50);}
    .background-color__pink-500{background-color:var(--color__pink-500);}
    .background-color__pink-600{background-color:var(--color__pink-600);}
    .background-color__pink-700{background-color:var(--color__pink-700);}
    .background-color__pink-800{background-color:var(--color__pink-800);}
    .background-color__pink-900{background-color:var(--color__pink-900);}
    .background-color__pink-950{background-color:var(--color__pink-950);}
    .background-color__purple-100{background-color:var(--color__purple-100);}
    .background-color__purple-200{background-color:var(--color__purple-200);}
    .background-color__purple-300{background-color:var(--color__purple-300);}
    .background-color__purple-400{background-color:var(--color__purple-400);}
    .background-color__purple-50{background-color:var(--color__purple-50);}
    .background-color__purple-500{background-color:var(--color__purple-500);}
    .background-color__purple-600{background-color:var(--color__purple-600);}
    .background-color__purple-700{background-color:var(--color__purple-700);}
    .background-color__purple-800{background-color:var(--color__purple-800);}
    .background-color__purple-900{background-color:var(--color__purple-900);}
    .background-color__purple-950{background-color:var(--color__purple-950);}
    .background-color__red-100{background-color:var(--color__red-100);}
    .background-color__red-200{background-color:var(--color__red-200);}
    .background-color__red-300{background-color:var(--color__red-300);}
    .background-color__red-400{background-color:var(--color__red-400);}
    .background-color__red-50{background-color:var(--color__red-50);}
    .background-color__red-500{background-color:var(--color__red-500);}
    .background-color__red-600{background-color:var(--color__red-600);}
    .background-color__red-700{background-color:var(--color__red-700);}
    .background-color__red-800{background-color:var(--color__red-800);}
    .background-color__red-900{background-color:var(--color__red-900);}
    .background-color__red-950{background-color:var(--color__red-950);}
    .background-color__teal-100{background-color:var(--color__teal-100);}
    .background-color__teal-200{background-color:var(--color__teal-200);}
    .background-color__teal-300{background-color:var(--color__teal-300);}
    .background-color__teal-400{background-color:var(--color__teal-400);}
    .background-color__teal-50{background-color:var(--color__teal-50);}
    .background-color__teal-500{background-color:var(--color__teal-500);}
    .background-color__teal-600{background-color:var(--color__teal-600);}
    .background-color__teal-700{background-color:var(--color__teal-700);}
    .background-color__teal-800{background-color:var(--color__teal-800);}
    .background-color__teal-900{background-color:var(--color__teal-900);}
    .background-color__teal-950{background-color:var(--color__teal-950);}
    .background-color__transparent{background-color:transparent;}
    .background-color__white{background-color:var(--color__white);}
    .background-color__yellow-100{background-color:var(--color__yellow-100);}
    .background-color__yellow-200{background-color:var(--color__yellow-200);}
    .background-color__yellow-300{background-color:var(--color__yellow-300);}
    .background-color__yellow-400{background-color:var(--color__yellow-400);}
    .background-color__yellow-50{background-color:var(--color__yellow-50);}
    .background-color__yellow-500{background-color:var(--color__yellow-500);}
    .background-color__yellow-600{background-color:var(--color__yellow-600);}
    .background-color__yellow-700{background-color:var(--color__yellow-700);}
    .background-color__yellow-800{background-color:var(--color__yellow-800);}
    .background-color__yellow-900{background-color:var(--color__yellow-900);}
    .background-color__yellow-950{background-color:var(--color__yellow-950);}
    .border-color__black{border-color:var(--color__black);}
    .border-color__blue-100{border-color:var(--color__blue-100);}
    .border-color__blue-200{border-color:var(--color__blue-200);}
    .border-color__blue-300{border-color:var(--color__blue-300);}
    .border-color__blue-400{border-color:var(--color__blue-400);}
    .border-color__blue-50{border-color:var(--color__blue-50);}
    .border-color__blue-500{border-color:var(--color__blue-500);}
    .border-color__blue-600{border-color:var(--color__blue-600);}
    .border-color__blue-700{border-color:var(--color__blue-700);}
    .border-color__blue-800{border-color:var(--color__blue-800);}
    .border-color__blue-900{border-color:var(--color__blue-900);}
    .border-color__blue-950{border-color:var(--color__blue-950);}
    .border-color__currentColor{border-color:currentColor;}
    .border-color__gray-100{border-color:var(--color__gray-100);}
    .border-color__gray-200{border-color:var(--color__gray-200);}
    .border-color__gray-300{border-color:var(--color__gray-300);}
    .border-color__gray-400{border-color:var(--color__gray-400);}
    .border-color__gray-50{border-color:var(--color__gray-50);}
    .border-color__gray-500{border-color:var(--color__gray-500);}
    .border-color__gray-600{border-color:var(--color__gray-600);}
    .border-color__gray-700{border-color:var(--color__gray-700);}
    .border-color__gray-800{border-color:var(--color__gray-800);}
    .border-color__gray-900{border-color:var(--color__gray-900);}
    .border-color__gray-950{border-color:var(--color__gray-950);}
    .border-color__green-100{border-color:var(--color__green-100);}
    .border-color__green-200{border-color:var(--color__green-200);}
    .border-color__green-300{border-color:var(--color__green-300);}
    .border-color__green-400{border-color:var(--color__green-400);}
    .border-color__green-50{border-color:var(--color__green-50);}
    .border-color__green-500{border-color:var(--color__green-500);}
    .border-color__green-600{border-color:var(--color__green-600);}
    .border-color__green-700{border-color:var(--color__green-700);}
    .border-color__green-800{border-color:var(--color__green-800);}
    .border-color__green-900{border-color:var(--color__green-900);}
    .border-color__green-950{border-color:var(--color__green-950);}
    .border-color__lilac-100{border-color:var(--color__lilac-100);}
    .border-color__lilac-200{border-color:var(--color__lilac-200);}
    .border-color__lilac-300{border-color:var(--color__lilac-300);}
    .border-color__lilac-400{border-color:var(--color__lilac-400);}
    .border-color__lilac-50{border-color:var(--color__lilac-50);}
    .border-color__lilac-500{border-color:var(--color__lilac-500);}
    .border-color__lilac-600{border-color:var(--color__lilac-600);}
    .border-color__lilac-700{border-color:var(--color__lilac-700);}
    .border-color__lilac-800{border-color:var(--color__lilac-800);}
    .border-color__lilac-900{border-color:var(--color__lilac-900);}
    .border-color__lilac-950{border-color:var(--color__lilac-950);}
    .border-color__orange-100{border-color:var(--color__orange-100);}
    .border-color__orange-200{border-color:var(--color__orange-200);}
    .border-color__orange-300{border-color:var(--color__orange-300);}
    .border-color__orange-400{border-color:var(--color__orange-400);}
    .border-color__orange-50{border-color:var(--color__orange-50);}
    .border-color__orange-500{border-color:var(--color__orange-500);}
    .border-color__orange-600{border-color:var(--color__orange-600);}
    .border-color__orange-700{border-color:var(--color__orange-700);}
    .border-color__orange-800{border-color:var(--color__orange-800);}
    .border-color__orange-900{border-color:var(--color__orange-900);}
    .border-color__orange-950{border-color:var(--color__orange-950);}
    .border-color__pink-100{border-color:var(--color__pink-100);}
    .border-color__pink-200{border-color:var(--color__pink-200);}
    .border-color__pink-300{border-color:var(--color__pink-300);}
    .border-color__pink-400{border-color:var(--color__pink-400);}
    .border-color__pink-50{border-color:var(--color__pink-50);}
    .border-color__pink-500{border-color:var(--color__pink-500);}
    .border-color__pink-600{border-color:var(--color__pink-600);}
    .border-color__pink-700{border-color:var(--color__pink-700);}
    .border-color__pink-800{border-color:var(--color__pink-800);}
    .border-color__pink-900{border-color:var(--color__pink-900);}
    .border-color__pink-950{border-color:var(--color__pink-950);}
    .border-color__purple-100{border-color:var(--color__purple-100);}
    .border-color__purple-200{border-color:var(--color__purple-200);}
    .border-color__purple-300{border-color:var(--color__purple-300);}
    .border-color__purple-400{border-color:var(--color__purple-400);}
    .border-color__purple-50{border-color:var(--color__purple-50);}
    .border-color__purple-500{border-color:var(--color__purple-500);}
    .border-color__purple-600{border-color:var(--color__purple-600);}
    .border-color__purple-700{border-color:var(--color__purple-700);}
    .border-color__purple-800{border-color:var(--color__purple-800);}
    .border-color__purple-900{border-color:var(--color__purple-900);}
    .border-color__purple-950{border-color:var(--color__purple-950);}
    .border-color__red-100{border-color:var(--color__red-100);}
    .border-color__red-200{border-color:var(--color__red-200);}
    .border-color__red-300{border-color:var(--color__red-300);}
    .border-color__red-400{border-color:var(--color__red-400);}
    .border-color__red-50{border-color:var(--color__red-50);}
    .border-color__red-500{border-color:var(--color__red-500);}
    .border-color__red-600{border-color:var(--color__red-600);}
    .border-color__red-700{border-color:var(--color__red-700);}
    .border-color__red-800{border-color:var(--color__red-800);}
    .border-color__red-900{border-color:var(--color__red-900);}
    .border-color__red-950{border-color:var(--color__red-950);}
    .border-color__teal-100{border-color:var(--color__teal-100);}
    .border-color__teal-200{border-color:var(--color__teal-200);}
    .border-color__teal-300{border-color:var(--color__teal-300);}
    .border-color__teal-400{border-color:var(--color__teal-400);}
    .border-color__teal-50{border-color:var(--color__teal-50);}
    .border-color__teal-500{border-color:var(--color__teal-500);}
    .border-color__teal-600{border-color:var(--color__teal-600);}
    .border-color__teal-700{border-color:var(--color__teal-700);}
    .border-color__teal-800{border-color:var(--color__teal-800);}
    .border-color__teal-900{border-color:var(--color__teal-900);}
    .border-color__teal-950{border-color:var(--color__teal-950);}
    .border-color__transparent{border-color:transparent;}
    .border-color__white{border-color:var(--color__white);}
    .border-color__yellow-100{border-color:var(--color__yellow-100);}
    .border-color__yellow-200{border-color:var(--color__yellow-200);}
    .border-color__yellow-300{border-color:var(--color__yellow-300);}
    .border-color__yellow-400{border-color:var(--color__yellow-400);}
    .border-color__yellow-50{border-color:var(--color__yellow-50);}
    .border-color__yellow-500{border-color:var(--color__yellow-500);}
    .border-color__yellow-600{border-color:var(--color__yellow-600);}
    .border-color__yellow-700{border-color:var(--color__yellow-700);}
    .border-color__yellow-800{border-color:var(--color__yellow-800);}
    .border-color__yellow-900{border-color:var(--color__yellow-900);}
    .border-color__yellow-950{border-color:var(--color__yellow-950);}
    .gap__0{gap:0;}
    .gap__1{gap:1px;}
    .gap__2xl{gap:var(--space__2xl);}
    .gap__3xl{gap:var(--space__3xl);}
    .gap__4xl{gap:var(--space__4xl);}
    .gap__5xl{gap:var(--space__5xl);}
    .gap__lg{gap:var(--space__lg);}
    .gap__md{gap:var(--space__md);}
    .gap__sm{gap:var(--space__sm);}
    .gap__xl{gap:var(--space__xl);}
    .gap__xs{gap:var(--space__xs);}
    .row-gap__0{row-gap:0;}
    .row-gap__1{row-gap:1px;}
    .row-gap__2xl{row-gap:var(--space__2xl);}
    .row-gap__3xl{row-gap:var(--space__3xl);}
    .row-gap__4xl{row-gap:var(--space__4xl);}
    .row-gap__5xl{row-gap:var(--space__5xl);}
    .row-gap__lg{row-gap:var(--space__lg);}
    .row-gap__md{row-gap:var(--space__md);}
    .row-gap__sm{row-gap:var(--space__sm);}
    .row-gap__xl{row-gap:var(--space__xl);}
    .row-gap__xs{row-gap:var(--space__xs);}
    .column-gap__0{column-gap:0;}
    .column-gap__1{column-gap:1px;}
    .column-gap__2xl{column-gap:var(--space__2xl);}
    .column-gap__3xl{column-gap:var(--space__3xl);}
    .column-gap__4xl{column-gap:var(--space__4xl);}
    .column-gap__5xl{column-gap:var(--space__5xl);}
    .column-gap__lg{column-gap:var(--space__lg);}
    .column-gap__md{column-gap:var(--space__md);}
    .column-gap__sm{column-gap:var(--space__sm);}
    .column-gap__xl{column-gap:var(--space__xl);}
    .column-gap__xs{column-gap:var(--space__xs);}
    .flex-direction__column{flex-direction:column;}
    .flex-direction__column-reverse{flex-direction:column-reverse;}
    .flex-direction__row{flex-direction:row;}
    .flex-direction__row-reverse{flex-direction:row-reverse;}
    .display__block{display:block;}
    .display__contents{display:contents;}
    .display__flex{display:flex;}
    .display__grid{display:grid;}
    .display__inline{display:inline;}
    .display__inline-block{display:inline-block;}
    .display__inline-flex{display:inline-flex;}
    .display__inline-grid{display:inline-grid;}
    .display__none{display:none;}
    .align-items__baseline{align-items:baseline;}
    .align-items__center{align-items:center;}
    .align-items__end{align-items:end;}
    .align-items__start{align-items:start;}
    .align-items__stretch{align-items:stretch;}
    .align-self__baseline{align-self:baseline;}
    .align-self__center{align-self:center;}
    .align-self__end{align-self:end;}
    .align-self__start{align-self:start;}
    .align-self__stretch{align-self:stretch;}
    .justify-self__baseline{justify-self:baseline;}
    .justify-self__center{justify-self:center;}
    .justify-self__end{justify-self:end;}
    .justify-self__start{justify-self:start;}
    .justify-self__stretch{justify-self:stretch;}
    .justify-content__center{justify-content:center;}
    .justify-content__end{justify-content:end;}
    .justify-content__space-around{justify-content:space-around;}
    .justify-content__space-between{justify-content:space-between;}
    .justify-content__space-evenly{justify-content:space-evenly;}
    .justify-content__start{justify-content:start;}
    .justify-content__stretch{justify-content:stretch;}
    .align-content__baseline{align-content:baseline;}
    .align-content__center{align-content:center;}
    .align-content__end{align-content:end;}
    .align-content__space-around{align-content:space-around;}
    .align-content__space-between{align-content:space-between;}
    .align-content__space-evenly{align-content:space-evenly;}
    .align-content__start{align-content:start;}
    .align-content__stretch{align-content:stretch;}
    .border-style__dashed{border-style:dashed;}
    .border-style__solid{border-style:solid;}
    .border-width__0{border-width:0;}
    .border-width__1{border-width:1px;}
    .border-inline-width__0{border-inline-width:0;}
    .border-inline-width__1{border-inline-width:1px;}
    .border-inline-start-width__0{border-inline-start-width:0;}
    .border-inline-start-width__1{border-inline-start-width:1px;}
    .border-inline-end-width__0{border-inline-end-width:0;}
    .border-inline-end-width__1{border-inline-end-width:1px;}
    .border-block-width__0{border-block-width:0;}
    .border-block-width__1{border-block-width:1px;}
    .border-block-start-width__0{border-block-start-width:0;}
    .border-block-start-width__1{border-block-start-width:1px;}
    .border-block-end-width__0{border-block-end-width:0;}
    .border-block-end-width__1{border-block-end-width:1px;}"
  `);
});

it("should generate correct CSS for Stack component", async () => {
  const uno = await createGenerator({
    presets: [
      presetBoxComponent({
        descriptors,
        components: ["Box", "Stack"],
      }),
    ],
  });
  const output = await uno.generate(`
    <Box>
      <div>
        <Stack
          flex={1}
          flex={2}
          flexWrap="wrap"
          flexWrap="nowrap"
        >
          Hello
        </Stack>
      </div>
    </Box>
  `);
  expect(output.css).toMatchInlineSnapshot(`
    "/* layer: default */
    .flex__1{flex:1;}
    .flex__2{flex:2;}
    .flex-wrap__nowrap{flex-wrap:nowrap;}
    .flex-wrap__wrap{flex-wrap:wrap;}"
  `);
});

it("should generate css with fallbacks", async () => {
  const uno = await createGenerator({
    presets: [
      presetBoxComponent({
        components: ["Grid"],
        descriptors: {
          overflows: {
            properties: [
              "overflow",
              { name: "overflowBlock", fallback: "overflowY" },
              { name: "overflowInline", fallback: "overflowX" },
            ],
          },
        },
      }),
    ],
  });
  const output = await uno.generate(`
    <Grid
      overflowBlock="auto"
      overflowInline="auto"
    />
  `);
  expect(output.css).toMatchInlineSnapshot(`
    "/* layer: default */
    .overflow-block__auto{overflow-y:auto;overflow-block:auto;}
    .overflow-inline__auto{overflow-x:auto;overflow-inline:auto;}"
  `);
});

it("should generate correct CSS for Grid component", async () => {
  const uno = await createGenerator({
    presets: [
      presetBoxComponent({
        descriptors,
        components: ["Grid"],
      }),
    ],
  });
  const output = await uno.generate(`
    <Grid
      inline
      areas='"header header" "content content" "footer footer"'
      area="header"
      columns="200px 1fr 200px"
      rows="100px 50px"
      autoRows="auto"
    >
      <Grid row="1 / -1" column="1">
        Hello
      </Grid>
      <Grid row="1 / -1" column="1">
        Hello
      </Grid>
      <Grid row="1 / -1" column="1">
        Hello
      </Grid>
    </Grid>
  `);
  expect(output.css).toMatchInlineSnapshot(`
    "/* layer: default */
    .grid-template-columns__200px_1fr_200px{grid-template-columns:200px 1fr 200px;}
    .grid-template-areas__\\"header_header\\"_\\"content_content\\"_\\"footer_footer\\"{grid-template-areas:"header header" "content content" "footer footer";}
    .grid-template-rows__100px_50px{grid-template-rows:100px 50px;}
    .grid-auto-rows__auto{grid-auto-rows:auto;}
    .grid-column__1{grid-column:1;}
    .grid-area__header{grid-area:header;}
    .grid-row__1\\/-1{grid-row:1 / -1;}"
  `);
});

it("should generate one class for 300 and 300px, and resolve responsive shortcuts", async () => {
  const uno = await createGenerator({
    theme,
    presets: [
      presetBoxComponent({
        descriptors,
        components: ["Box"],
      }),
    ],
  });
  const output = await uno.generate(`
    <Box
      inlineSize={300}
      inlineSize="300px"
      md:inlineSize="-8px"
      inset="0px"
      inset={0}
      margin="1px"
      margin={1}
      md:direction="row"
      md:columns="1fr 2fr"
    />
  `);
  expect(output.css).toMatchInlineSnapshot(`
    "/* layer: default */
    .margin__1{margin:1px;}
    .inline-size__300{inline-size:300px;}
    .inset__0{inset:0;}
    @media (min-width: 48em){
    .md\\:flex-direction__row{flex-direction:row;}
    .md\\:grid-template-columns__1fr_2fr{grid-template-columns:1fr 2fr;}
    .md\\:inline-size__-8{inline-size:-8px;}
    }"
  `);
});

it("should generate CSS from class names rendered by Box (runtime mode)", async () => {
  const uno = await createGenerator({
    theme,
    presets: [
      presetBoxComponent({
        descriptors,
        components: ["Grid"],
      }),
    ],
  });
  // What `@unocss/runtime` sees: the `outerHTML` of an element rendered by Box.
  const output = await uno.generate(
    `<div data-component="Grid" class="grid-template-columns__200px_minmax(900px,1fr)_100px md:grid-template-areas__&quot;side-bar_main&quot;_&quot;footer_footer&quot; grid-row__1/-1"></div>`,
  );
  expect(output.css).toMatchInlineSnapshot(`
    "/* layer: default */
    .grid-template-columns__200px_minmax\\(900px\\,1fr\\)_100px{grid-template-columns:200px minmax(900px,1fr) 100px;}
    .grid-row__1\\/-1{grid-row:1/-1;}
    @media (min-width: 48em){
    .md\\:grid-template-areas__\\"side-bar_main\\"_\\"footer_footer\\"{grid-template-areas:"side-bar main" "footer footer";}
    }"
  `);
});

it("should handle backticks in expressions", async () => {
  const uno = await createGenerator({
    presets: [
      presetBoxComponent({
        descriptors,
        components: ["Grid"],
      }),
    ],
  });
  const output = await uno.generate(
    '<Grid areas={`"header header" "content content" "footer footer"`} />',
  );
  expect(output.css).toMatchInlineSnapshot(`
    "/* layer: default */
    .grid-template-areas__\\"header_header\\"_\\"content_content\\"_\\"footer_footer\\"{grid-template-areas:"header header" "content content" "footer footer";}"
  `);
});
