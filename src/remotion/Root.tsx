import { registerRoot, Composition } from "remotion";
import { DemoVideo, TOTAL_FRAMES } from "./DemoVideo";

export function Root() {
  return (
    <Composition
      id="MindEaseDemo"
      component={DemoVideo}
      durationInFrames={TOTAL_FRAMES}
      fps={30}
      width={1920}
      height={1080}
    />
  );
}

registerRoot(Root);
