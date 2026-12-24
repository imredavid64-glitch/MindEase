import { registerRoot, Composition } from "remotion";
import { DemoVideo } from "./DemoVideo";

export function Root() {
  return (
    <Composition
      id="MindEaseDemo"
      component={DemoVideo}
      durationInFrames={900}
      fps={30}
      width={1920}
      height={1080}
    />
  );
}

registerRoot(Root);
