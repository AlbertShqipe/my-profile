import { Controller } from "@hotwired/stimulus"

// Connects to data-controller="lightbox"
// Opens gallery images full screen in a native <dialog>; arrows, swipes and Escape work too.
export default class extends Controller {
  static targets = ["image", "dialog", "view"]

  open({ params: { index } }) {
    this.show(index)
    this.dialogTarget.showModal()
    document.body.classList.add("lightbox-open")
  }

  disconnect() {
    this.unlock()
  }

  // Runs on the dialog's own close event, so Escape is covered too
  unlock() {
    document.body.classList.remove("lightbox-open")
  }

  close() {
    this.dialogTarget.close()
  }

  next() {
    this.show((this.index + 1) % this.imageTargets.length)
  }

  prev() {
    this.show((this.index - 1 + this.imageTargets.length) % this.imageTargets.length)
  }

  // A click on the dark area around the photo closes it
  backdrop(event) {
    if (event.target === this.dialogTarget) this.close()
  }

  key(event) {
    if (event.key === "ArrowRight") this.next()
    if (event.key === "ArrowLeft") this.prev()
  }

  touchStart({ touches }) {
    // Two fingers, or an already zoomed photo: the visitor is zooming or panning
    const zoomed = (window.visualViewport?.scale ?? 1) > 1.01
    this.swipe = touches.length === 1 && !zoomed ? { x: touches[0].clientX, y: touches[0].clientY } : null
  }

  touchEnd({ changedTouches }) {
    if (!this.swipe) return
    const dx = changedTouches[0].clientX - this.swipe.x
    const dy = changedTouches[0].clientY - this.swipe.y
    this.swipe = null
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.5) return
    dx < 0 ? this.next() : this.prev()
  }

  touchCancel() {
    this.swipe = null
  }

  show(index) {
    this.index = index
    const image = this.imageTargets[index]
    this.viewTarget.src = image.currentSrc || image.src
    this.viewTarget.alt = image.alt
  }
}
