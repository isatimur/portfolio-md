// The few fixed words the engine prints itself. Everything else is the user's text.
// A language without a row falls back to English.

const T = {
  en: { client: 'Client', year: 'Year', role: 'Role', problem: 'Problem', approach: 'Approach', outcome: 'Outcome', about: 'About', work: 'Selected work', contact: 'Contact', kind: 'Kind words', awards: 'Awards', portfolio: 'Portfolio', sheet: 'Contact sheet', email: 'Email', web: 'Web', phone: 'Phone', continued: 'continued', close: 'Close', prev: 'Previous image', next: 'Next image', open: 'Open image', skip: 'Skip to content', top: 'Back to top', viewer: 'Image viewer', of: 'of', sections: 'Sections' },
  pt: { client: 'Cliente', year: 'Ano', role: 'Função', problem: 'Desafio', approach: 'Abordagem', outcome: 'Resultado', about: 'Sobre', work: 'Trabalho selecionado', contact: 'Contacto', kind: 'Palavras de clientes', awards: 'Prémios', portfolio: 'Portefólio', sheet: 'Folha de contactos', email: 'Email', web: 'Web', phone: 'Telefone', continued: 'continuação', close: 'Fechar', prev: 'Imagem anterior', next: 'Imagem seguinte', open: 'Abrir imagem', skip: 'Saltar para o conteúdo', top: 'Voltar ao topo', viewer: 'Visualizador de imagens', of: 'de', sections: 'Secções' },
  es: { client: 'Cliente', year: 'Año', role: 'Rol', problem: 'Reto', approach: 'Enfoque', outcome: 'Resultado', about: 'Sobre mí', work: 'Trabajo seleccionado', contact: 'Contacto', kind: 'Palabras de clientes', awards: 'Premios', portfolio: 'Portafolio', sheet: 'Hoja de contactos', email: 'Correo', web: 'Web', phone: 'Teléfono', continued: 'continuación', close: 'Cerrar', prev: 'Imagen anterior', next: 'Imagen siguiente', open: 'Abrir imagen', skip: 'Saltar al contenido', top: 'Volver arriba', viewer: 'Visor de imágenes', of: 'de', sections: 'Secciones' },
  fr: { client: 'Client', year: 'Année', role: 'Rôle', problem: 'Problème', approach: 'Approche', outcome: 'Résultat', about: 'À propos', work: 'Travaux choisis', contact: 'Contact', kind: 'Témoignages', awards: 'Prix', portfolio: 'Portfolio', sheet: 'Planche contact', email: 'E-mail', web: 'Web', phone: 'Téléphone', continued: 'suite', close: 'Fermer', prev: 'Image précédente', next: 'Image suivante', open: "Ouvrir l'image", skip: 'Aller au contenu', top: 'Haut de page', viewer: "Visionneuse d'images", of: 'sur', sections: 'Sections' },
  de: { client: 'Kunde', year: 'Jahr', role: 'Rolle', problem: 'Aufgabe', approach: 'Ansatz', outcome: 'Ergebnis', about: 'Über mich', work: 'Ausgewählte Arbeiten', contact: 'Kontakt', kind: 'Stimmen', awards: 'Auszeichnungen', portfolio: 'Portfolio', sheet: 'Kontaktbogen', email: 'E-Mail', web: 'Web', phone: 'Telefon', continued: 'Fortsetzung', close: 'Schließen', prev: 'Voriges Bild', next: 'Nächstes Bild', open: 'Bild öffnen', skip: 'Zum Inhalt springen', top: 'Nach oben', viewer: 'Bildbetrachter', of: 'von', sections: 'Abschnitte' },
};

/** The fixed words for a BCP 47 language tag. */
export function labels(lang) {
  return T[String(lang || 'en').toLowerCase().split('-')[0]] || T.en;
}
export const LABEL_LANGS = Object.keys(T);
