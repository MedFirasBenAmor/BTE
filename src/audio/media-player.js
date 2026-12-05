export class MediaPlayer {
  constructor(context) {
    this.context = context; this.element = document.createElement('audio');
    this.element.preload = 'metadata'; this.element.crossOrigin = 'anonymous';
    this.node = context.createMediaElementSource(this.element); this.url = null; this.file = null;
  }
  load(file) {
    if (this.url) URL.revokeObjectURL(this.url);
    this.file = file; this.url = URL.createObjectURL(file); this.element.src = this.url;
    return { name: file.name, type: file.type, duration: this.element.duration };
  }
  play() { return this.element.play(); }
  pause() { this.element.pause(); }
  seek(ratio) { if (Number.isFinite(this.element.duration)) this.element.currentTime = this.element.duration * ratio; }
  destroy() { this.pause(); this.node.disconnect(); this.element.removeAttribute('src'); this.element.load(); if (this.url) URL.revokeObjectURL(this.url); }
}
