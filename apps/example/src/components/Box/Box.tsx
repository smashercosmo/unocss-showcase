import { createBoxComponent } from "@unocss-box-component/create";

import { descriptors } from "#src/descriptors";
import { theme } from "#src/tokens";

export let Box = createBoxComponent({ descriptors, theme });
