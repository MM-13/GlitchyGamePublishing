// Back link: return to the page the visitor came from on this site (and to where they were on it).
// Arriving from elsewhere, or in a new tab, it simply opens the All games page it links to.
document.querySelectorAll(".back-link").forEach((link) => link.addEventListener("click", (event) => {
    const fromThisSite = document.referrer && new URL(document.referrer).origin === location.origin;
    if (fromThisSite && history.length > 1) {
        event.preventDefault();
        history.back();
    }
}));

// Screenshot slider on game pages: the arrow buttons move the strip most of its width
// (swiping and scrolling sideways work too). An arrow is disabled at its end.
document.querySelectorAll(".screens-slider").forEach((slider) => {
    const track = slider.querySelector(".screens");
    const [prev, next] = slider.querySelectorAll(".screens-nav");
    const update = () => {
        prev.disabled = track.scrollLeft <= 2;
        next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    };
    [prev, next].forEach((button) => button.addEventListener("click", () => {
        track.scrollBy({ left: track.clientWidth * 0.8 * Number(button.dataset.dir), behavior: "smooth" });
    }));
    track.addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    update();
});
