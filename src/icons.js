// Ícones dos grupos de peças, desenhados para esta página (traço na cor do personagem).
const PATHS = {
  // emblema com divisas de rank
  classe: '<path d="M12 2.5 20 6v6.5c0 4.2-3.2 7.3-8 9-4.8-1.7-8-4.8-8-9V6z"/><path d="m8 11.5 4-3 4 3M8 15.5l4-3 4 3"/>',
  // espada
  'master-art': '<path d="M21 3v4L10.5 17.5l-4-4L17 3z"/><path d="m4 12 8 8M7.5 16.5 3.5 20.5"/>',
  // centelha: efeito passivo, sempre ativo
  'master-skill': '<path d="M12 2.5c.8 5.6 3.9 8.7 9.5 9.5-5.6.8-8.7 3.9-9.5 9.5-.8-5.6-3.9-8.7-9.5-9.5 5.6-.8 8.7-3.9 9.5-9.5z"/>',
  // gema lapidada
  gema: '<path d="M7 4h10l4.5 5.5L12 21 2.5 9.5z"/><path d="M2.5 9.5h19M7 4l2 5.5L12 21l3-11.5L17 4"/>',
  // anel com pedra
  acessorio: '<circle cx="12" cy="15" r="7"/><path d="M12 8 7.5 4.5l2-2.5h5l2 2.5z"/>',
};

export function pieceIcon(type) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${PATHS[type]}</svg>`;
}
