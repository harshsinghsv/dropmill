import { lazy } from "react";
import type { ToolComponentProps } from "@/engines/types";
import type { Form } from "./forms/types.ts";

type Forms = Record<string, Form>;
/** A screen for one group of tools. A tool without a form is an error, never another tool's result. */
const screen = (load: () => Promise<Forms>) =>
  lazy(async () => {
    const [{ ToolForm }, forms] = await Promise.all([import("./ToolForm"), load()]);
    return {
      default: (props: ToolComponentProps) => {
        const form = forms[props.meta.id];
        if (!form) throw new Error(`${props.meta.name} has no form.`);
        return <ToolForm key={props.meta.id} {...props} form={form} />;
      },
    };
  });
export const LOADERS = {
  text: () => import("./forms/text.ts").then((m) => m.TEXT_FORMS),
  images: () => import("./forms/images.ts").then((m) => m.IMAGE_FORMS),
  design: () => import("./forms/design.ts").then((m) => m.DESIGN_FORMS),
  pdf: () => import("./forms/pdf.ts").then((m) => m.PDF_FORMS),
  sound: () => import("./forms/sound.ts").then((m) => m.SOUND_FORMS),
};
export const SCREENS = { text: screen(LOADERS.text), images: screen(LOADERS.images), design: screen(LOADERS.design), pdf: screen(LOADERS.pdf), sound: screen(LOADERS.sound) };
