const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));

const navLinks = [...document.querySelectorAll('.nav-link')];
const sections = [...document.querySelectorAll('main section[id]')];
const navObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    navLinks.forEach((link) => link.classList.toggle('is-active', link.getAttribute('href') === `#${entry.target.id}`));
    document.querySelectorAll('.case-item').forEach((item) => item.classList.toggle('is-selected', item.dataset.target === entry.target.id));
  });
}, { rootMargin: '-34% 0px -58% 0px', threshold: 0 });
sections.forEach((section) => navObserver.observe(section));

document.querySelectorAll('.case-item').forEach((item) => {
  item.addEventListener('click', () => document.getElementById(item.dataset.target)?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
});

const filterButtons = [...document.querySelectorAll('.filter-button')];
const workCards = [...document.querySelectorAll('.work-card')];
filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    filterButtons.forEach((item) => item.classList.toggle('is-active', item === button));
    workCards.forEach((card) => card.classList.toggle('is-hidden', filter !== 'all' && card.dataset.category !== filter));
  });
});

document.querySelector('.rail-toggle')?.addEventListener('click', () => {
  document.querySelector('.case-rail')?.classList.toggle('is-collapsed');
});
