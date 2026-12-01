(() => {
  "use strict";
  const copy = {
  "pt": {
    "about": "Sobre nós",
    "home": "Início",
    "menu": "Carta",
    "skip": "Saltar para o conteúdo",
    "nav": "Navegação principal",
    "langs": "Escolher idioma",
    "kicker": "Taberna · Braga",
    "headline": "À mesa, com tradição.",
    "intro": "Na Praça Velha, no centro histórico de Braga, o Colher d’Pau é uma taberna de cozinha tradicional portuguesa. Damos primazia aos produtos frescos, aos petiscos para partilhar e aos pratos que nos fazem voltar à mesa.",
    "openMenu": "Ver a carta",
    "photo": "Entrada e esplanada do Colher d’Pau",
    "foodTag": "A nossa cozinha",
    "foodTitle": "Dos petiscos aos clássicos.",
    "foodBody": "Da tábua à Colher d’Pau ao bacalhau à Braga e ao arroz de pato, a carta passa por sabores conhecidos da cozinha portuguesa. Também há opções vegetarianas, sobremesas e sugestões do chefe.",
    "visitTag": "A sua visita",
    "visitTitle": "Estamos na Praça Velha.",
    "map": "Ver no mapa",
    "history": "O Colher d’Pau era uma taberna pequena. Com a atual gerência, a sala ganhou espaço para receber mais gente, sem perder o que a trouxe até aqui: a cozinha tradicional e o gosto de receber."
  },
  "en": {
    "about": "About us",
    "home": "Home",
    "menu": "Menu",
    "skip": "Skip to content",
    "nav": "Main navigation",
    "langs": "Choose a language",
    "kicker": "Tavern · Braga",
    "headline": "A taste of tradition.",
    "intro": "Colher d’Pau is a traditional Portuguese tavern in Praça Velha, in Braga’s historic centre. We focus on fresh ingredients, small plates to share and the kind of dishes you come back for.",
    "openMenu": "View the menu",
    "photo": "Entrance and terrace of Colher d’Pau",
    "foodTag": "Our cooking",
    "foodTitle": "From small plates to classics.",
    "foodBody": "From the Colher d’Pau sharing board to Braga-style cod and duck rice, the menu features familiar Portuguese flavours. There are also vegetarian options, desserts and the chef’s suggestions.",
    "visitTag": "Plan your visit",
    "visitTitle": "Find us in Praça Velha.",
    "map": "View on map",
    "history": "Colher d’Pau was once a small tavern. Under the current management, the dining room grew to welcome more guests while keeping the same spirit: traditional cooking and a warm welcome."
  },
  "fr": {
    "about": "À propos",
    "home": "Accueil",
    "menu": "Carte",
    "skip": "Aller au contenu",
    "nav": "Navigation principale",
    "langs": "Choisir la langue",
    "kicker": "Taverne · Braga",
    "headline": "La tradition à table.",
    "intro": "Sur la Praça Velha, dans le centre historique de Braga, le Colher d’Pau est une taverne de cuisine traditionnelle portugaise. Nous privilégions les produits frais, les petites assiettes à partager et les plats pour lesquels on revient.",
    "openMenu": "Voir la carte",
    "photo": "Entrée et terrasse du Colher d’Pau",
    "foodTag": "Notre cuisine",
    "foodTitle": "Des petites assiettes aux grands classiques.",
    "foodBody": "De la planche Colher d’Pau à la morue à la mode de Braga et au riz au canard, la carte réunit des saveurs portugaises. Elle propose aussi des plats végétariens, des desserts et les suggestions du chef.",
    "visitTag": "Préparer votre visite",
    "visitTitle": "Retrouvez-nous sur la Praça Velha.",
    "map": "Voir sur la carte",
    "history": "Le Colher d’Pau était une petite taverne. L’équipe actuelle a agrandi la salle pour accueillir davantage de personnes, tout en gardant le même esprit : une cuisine traditionnelle et le plaisir de recevoir."
  },
  "es": {
    "about": "Sobre nosotros",
    "home": "Inicio",
    "menu": "Carta",
    "skip": "Saltar al contenido",
    "nav": "Navegación principal",
    "langs": "Elegir idioma",
    "kicker": "Taberna · Braga",
    "headline": "La tradición en la mesa.",
    "intro": "En la Praça Velha, en el centro histórico de Braga, Colher d’Pau es una taberna de cocina tradicional portuguesa. Apostamos por los productos frescos, las raciones para compartir y los platos que invitan a volver.",
    "openMenu": "Ver la carta",
    "photo": "Entrada y terraza del Colher d’Pau",
    "foodTag": "Nuestra cocina",
    "foodTitle": "De los aperitivos a los clásicos.",
    "foodBody": "Desde la tabla Colher d’Pau hasta el bacalao al estilo de Braga y el arroz con pato, la carta reúne sabores portugueses. También hay opciones vegetarianas, postres y sugerencias del chef.",
    "visitTag": "Prepara tu visita",
    "visitTitle": "Estamos en la Praça Velha.",
    "map": "Ver en el mapa",
    "history": "Colher d’Pau era una pequeña taberna. La gestión actual amplió el comedor para recibir a más personas sin perder su esencia: la cocina tradicional y el gusto por la hospitalidad."
  },
  "de": {
    "about": "Über uns",
    "home": "Startseite",
    "menu": "Speisekarte",
    "skip": "Zum Inhalt springen",
    "nav": "Hauptnavigation",
    "langs": "Sprache wählen",
    "kicker": "Taverne · Braga",
    "headline": "Tradition auf dem Tisch.",
    "intro": "Das Colher d’Pau ist eine Taverne mit traditioneller portugiesischer Küche an der Praça Velha in Bragas Altstadt. Im Mittelpunkt stehen frische Zutaten, kleine Gerichte zum Teilen und Klassiker, für die man gerne wiederkommt.",
    "openMenu": "Speisekarte ansehen",
    "photo": "Eingang und Terrasse des Colher d’Pau",
    "foodTag": "Unsere Küche",
    "foodTitle": "Von kleinen Gerichten bis zu Klassikern.",
    "foodBody": "Von der Colher-d’Pau-Platte über Kabeljau nach Braga-Art bis zum Entenreis bietet unsere Karte portugiesische Klassiker. Dazu gibt es vegetarische Gerichte, Desserts und Empfehlungen des Küchenchefs.",
    "visitTag": "Ihr Besuch",
    "visitTitle": "Sie finden uns an der Praça Velha.",
    "map": "Auf der Karte ansehen",
    "history": "Früher war das Colher d’Pau eine kleine Taverne. Das heutige Team erweiterte den Gastraum, um mehr Gäste zu empfangen, und blieb dabei der traditionellen Küche und der Freude an der Gastfreundschaft treu."
  },
  "it": {
    "about": "Chi siamo",
    "home": "Home",
    "menu": "Menù",
    "skip": "Vai al contenuto",
    "nav": "Navigazione principale",
    "langs": "Scegli la lingua",
    "kicker": "Taverna · Braga",
    "headline": "La tradizione a tavola.",
    "intro": "In Praça Velha, nel centro storico di Braga, Colher d’Pau è una taverna di cucina tradizionale portoghese. Puntiamo su ingredienti freschi, assaggi da condividere e piatti per cui vale la pena tornare.",
    "openMenu": "Vedi il menù",
    "photo": "Ingresso e terrazza del Colher d’Pau",
    "foodTag": "La nostra cucina",
    "foodTitle": "Dagli assaggi ai grandi classici.",
    "foodBody": "Dal tagliere Colher d’Pau al baccalà alla maniera di Braga e al riso con anatra, il menù raccoglie sapori portoghesi. Ci sono anche proposte vegetariane, dolci e suggerimenti dello chef.",
    "visitTag": "Organizza la visita",
    "visitTitle": "Ci trovi in Praça Velha.",
    "map": "Vedi sulla mappa",
    "history": "Colher d’Pau era una piccola taverna. La gestione attuale ha ampliato la sala per accogliere più ospiti, mantenendo lo stesso spirito: cucina tradizionale e piacere dell’ospitalità."
  },
  "ru": {
    "about": "О нас",
    "home": "Главная",
    "menu": "Меню",
    "skip": "Перейти к содержанию",
    "nav": "Главная навигация",
    "langs": "Выбрать язык",
    "kicker": "Таверна · Брага",
    "headline": "Традиции за столом.",
    "intro": "Colher d’Pau — таверна традиционной португальской кухни на площади Праса-Велья в историческом центре Браги. Главное для нас — свежие продукты, закуски на компанию и блюда, за которыми хочется вернуться.",
    "openMenu": "Посмотреть меню",
    "photo": "Вход и терраса Colher d’Pau",
    "foodTag": "Наша кухня",
    "foodTitle": "От закусок до классики.",
    "foodBody": "От ассорти Colher d’Pau до трески по-брагски и риса с уткой — в меню знакомые вкусы португальской кухни. Есть и вегетарианские блюда, десерты и предложения шеф-повара.",
    "visitTag": "Планируйте визит",
    "visitTitle": "Мы на площади Праса-Велья.",
    "map": "Открыть на карте",
    "history": "Когда-то Colher d’Pau была небольшой таверной. Нынешняя команда расширила зал, чтобы принимать больше гостей, сохранив главное: традиционную кухню и радушие."
  }
};
  const asked = new URLSearchParams(location.search).get("lang");
  const lang = Object.hasOwn(copy, asked) ? asked : "pt";
  const t = copy[lang];
  const contactLabel={pt:"Contactos",en:"Contact",fr:"Contact",es:"Contacto",de:"Kontakt",it:"Contatti",ru:"Контакты"}[lang];
  document.querySelectorAll("[data-contacts-destination]").forEach(a => {
    a.href = "menu.html?lang=" + lang + "#contactos";
    a.textContent = contactLabel;
  });
  document.querySelectorAll("[data-about-link]").forEach(a => {
    a.href = "about.html?lang=" + lang;
    a.textContent = t.about;
  });
  document.querySelectorAll("[data-menu-link]").forEach(a => { a.href = "menu.html?lang=" + lang; });
  if (!document.body.classList.contains("about-page")) return;
  document.querySelector("[data-about-title]").textContent = t.about;
  document.documentElement.lang = lang;
  document.title = t.about + " · Colher d’Pau";
  document.querySelectorAll("[data-copy]").forEach(el => { el.textContent = t[el.dataset.copy]; });
  document.querySelectorAll("[data-label]").forEach(el => { el.setAttribute("aria-label", t[el.dataset.label]); });
  document.querySelectorAll("[data-alt]").forEach(el => { el.alt = t[el.dataset.alt]; });
  document.querySelectorAll("[data-about-language]").forEach(a => {
    const active = a.dataset.aboutLanguage === lang;
    a.classList.toggle("active", active);
    if (active) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
})();
