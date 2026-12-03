# unocss-box-component

Typed layout primitives (Box, Stack, Grid) whose props compile to static CSS through a UnoCSS preset. Two halves, Box at runtime and the preset at build time, must agree on every class name.

## Language

**Descriptor**:
A description of a group of CSS properties a Box accepts as props, with the values and theme token each one allows.
_Avoid_: rule config, prop definition

**Style prop**:
A Box prop that a descriptor describes, optionally prefixed with a breakpoint (`md:padding`). Every other prop is passed through to the rendered element.
_Avoid_: CSS prop, utility prop

**Style property**:
The CSS property behind one or more style props, with the rules for its values: which are explicit, which are token keys, whether a unitless number means pixels. `columns` and `md:gridTemplateColumns` are two style props for one style property, `gridTemplateColumns`.
_Avoid_: descriptor property, rule

**Shortcut**:
A shorter alias a descriptor gives a CSS property (`columns` for `gridTemplateColumns`). Shortcuts never appear in class names.
_Avoid_: alias

**Flag**:
A boolean prop of a primitive built on Box that sets one style property to a fixed value: `inline`, `row`, `wrap`. A flag wins over the style prop it replaces, but not over that prop's breakpoint versions.
_Avoid_: shortcut (a shortcut is another name for a style prop, not a fixed value)

**Utility**:
A style prop and its value written the way UnoCSS matches it against the preset's rules: `md:columns__1fr 2fr`. Utilities exist only inside UnoCSS; nothing renders them.
_Avoid_: token, class name

**Class name**:
The name of the CSS class Box renders for a style prop, and the selector the preset generates for it: `md:grid-template-columns__1fr_2fr`.
_Avoid_: selector, utility

**Runtime mode**:
Generating CSS in the browser from the class names Box rendered, instead of at build time from source code. Storybook uses it so that controls can set any value.
_Avoid_: dev mode, browser mode

**Class name scheme**:
The one rule that turns a style prop into its class name, and a class name back into its utility. Box, the preset and the extractor all follow it, so that a class Box renders always has CSS.
_Avoid_: naming convention, class name generation
