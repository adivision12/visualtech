"use client";

import { useWidth } from "@/lib/use-width";
import { createSystemLayout } from "./layout";
import { SystemPicture, type SystemPictureProps } from "./system-picture";

export function SystemDiagram(props: Omit<SystemPictureProps, "width">) {
  const [measure, width] = useWidth();
  const { height } = createSystemLayout(props, props.displays ?? {}, 300);
  return (
    <div ref={measure} className="w-full" style={{ minHeight: height }}>
      {width > 0 && <SystemPicture {...props} width={width} />}
    </div>
  );
}
