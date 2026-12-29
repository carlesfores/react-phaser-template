import Phaser from "phaser";

export function getView(scene) {
  const camera = scene.cameras.main;
  const width = camera.width;
  const height = camera.height;

  return { width, height, cx: width / 2, cy: height / 2 };
}

export function fitBackground(image, width, height) {
  const sourceWidth = image.frame?.realWidth || image.width;
  const sourceHeight = image.frame?.realHeight || image.height;
  const scale = Math.max(width / sourceWidth, height / sourceHeight);

  return image.setPosition(width / 2, height / 2).setScale(scale);
}

export function onViewResize(scene, relayout) {
  console.log("onViewResize");
  const handler = () => relayout();

  scene.scale.on(Phaser.Scale.Events.RESIZE, handler);

  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    scene.scale.off(Phaser.Scale.Events.RESIZE, handler);
  });
}

