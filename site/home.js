(() => {
  if (!('IntersectionObserver' in window) || !matchMedia('(prefers-reduced-motion: no-preference)').matches) return;

  const heading = document.querySelector('#involve-title');
  const headingThreshold = 0.3;
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio < headingThreshold) return;
    observer.unobserve(heading);

    const title = heading.textContent;
    const characters = Array.from(title);
    const letterInterval = 65;
    const letters = document.createElement('span');
    letters.className = 'home-involve-letters';
    letters.setAttribute('aria-hidden', 'true');
    letters.style.setProperty('--character-count', characters.length);
    letters.style.setProperty('--typing-duration', `${characters.length * letterInterval}ms`);

    characters.forEach((character, index) => {
      const letter = document.createElement('span');
      letter.textContent = character;
      letter.style.setProperty('--letter-delay', `${(index + 1) * letterInterval}ms`);
      letters.append(letter);
    });
    heading.setAttribute('aria-label', title);
    heading.replaceChildren(letters);
  }, { threshold: headingThreshold });
  observer.observe(heading);
})();
