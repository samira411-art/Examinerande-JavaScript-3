'use strict';


const CATEGORIES = [
  { name: 'Frukost', description: 'Bra start på dagen.' },
  { name: 'Middag', description: 'Varmrätter till vardag och fest.' },
  { name: 'Soppor', description: 'Värmande soppor och grytor.' },
  { name: 'Bakning', description: 'Bröd, bullar och kakor.' },
  { name: 'Dessert', description: 'Något sött efter maten.' },
];

const TAGS = ['Vegetariskt', 'Veganskt', 'Snabbt', 'Glutenfritt', 'Budget', 'Barnvänligt'];

const USERS = [
  { username: 'demo', email: 'demo@receptbanken.se', password: 'Demo1234' },
  { username: 'kocken', email: 'kocken@receptbanken.se', password: 'Kocken1234' },
];

const RECIPES = [
  {
    title: 'Overnight oats med blåbär',
    description: 'Gör frukosten kvällen innan, perfekt för stressiga morgnar.',
    ingredients: '1 dl havregryn\n1 dl havremjölk\n1 dl vaniljyoghurt\n1 msk chiafrön\n1 dl blåbär',
    instructions: 'Blanda havregryn, mjölk, yoghurt och chiafrön i en burk.\nStäll i kylen över natten.\nToppa med blåbär på morgonen.',
    cookingTime: 5, servings: 1, difficulty: 'easy',
    category: 'Frukost', tags: ['Vegetariskt', 'Snabbt'], author: 'demo',
  },
  {
    title: 'Pannkakor',
    description: 'Klassiska tunna pannkakor som alla barn gillar.',
    ingredients: '3 dl vetemjöl\n6 dl mjölk\n3 ägg\n0,5 tsk salt\n2 msk smör',
    instructions: 'Vispa mjöl och hälften av mjölken till en slät smet.\nTillsätt resten av mjölken, ägg och salt.\nSmält smöret och rör ner.\nStek tunna pannkakor i en het panna.',
    cookingTime: 30, servings: 4, difficulty: 'easy',
    category: 'Frukost', tags: ['Vegetariskt', 'Barnvänligt', 'Budget'], author: 'kocken',
  },
  {
    title: 'Krämig linsgryta',
    description: 'Mättande gryta med röda linser, kokosmjölk och curry.',
    ingredients: '2 dl röda linser\n1 gul lök\n2 vitlöksklyftor\n1 burk krossade tomater\n1 burk kokosmjölk\n1 msk curry\n1 grönsaksbuljongtärning',
    instructions: 'Hacka lök och vitlök och fräs i olja.\nTillsätt curry och fräs en minut.\nHäll i linser, tomater, kokosmjölk och buljong.\nKoka 15–20 minuter tills linserna är mjuka.\nServera med ris.',
    cookingTime: 30, servings: 4, difficulty: 'easy',
    category: 'Middag', tags: ['Veganskt', 'Vegetariskt', 'Budget', 'Glutenfritt'], author: 'demo',
  },
  {
    title: 'Ugnsbakad lax med citron',
    description: 'Enkel och god lax i ugn med potatis och citronsås.',
    ingredients: '600 g laxfilé\n1 citron\n800 g potatis\n2 dl crème fraiche\nFärsk dill\nSalt och peppar',
    instructions: 'Sätt ugnen på 200 grader.\nKoka potatisen.\nLägg laxen i en form, salta, peppra och lägg på citronskivor.\nBaka i ugnen ca 20 minuter.\nRör ihop crème fraiche, dill och lite citronsaft till en sås.',
    cookingTime: 35, servings: 4, difficulty: 'medium',
    category: 'Middag', tags: ['Glutenfritt'], author: 'kocken',
  },
  {
    title: 'Pasta carbonara',
    description: 'Italiensk klassiker utan grädde.',
    ingredients: '400 g spaghetti\n150 g pancetta\n3 äggulor\n1 ägg\n1 dl riven pecorino\nSvartpeppar',
    instructions: 'Koka pastan.\nStek pancettan krispig.\nVispa ihop äggulor, ägg och ost.\nBlanda den varma pastan med pancettan, dra av plattan och rör ner äggblandningen.\nSpä med lite pastavatten och peppra rikligt.',
    cookingTime: 20, servings: 4, difficulty: 'medium',
    category: 'Middag', tags: ['Snabbt'], author: 'demo',
  },
  {
    title: 'Tomatsoppa med basilika',
    description: 'Len soppa på krossade tomater, perfekt med en ostmacka.',
    ingredients: '2 burkar krossade tomater\n1 gul lök\n2 vitlöksklyftor\n5 dl grönsaksbuljong\n1 dl grädde\nFärsk basilika',
    instructions: 'Fräs hackad lök och vitlök.\nTillsätt tomater och buljong och låt koka 15 minuter.\nMixa slät, rör ner grädden och smaka av.\nToppa med basilika.',
    cookingTime: 25, servings: 4, difficulty: 'easy',
    category: 'Soppor', tags: ['Vegetariskt', 'Glutenfritt'], author: 'kocken',
  },
  {
    title: 'Kanelbullar',
    description: 'Saftiga kanelbullar med pärlsocker.',
    ingredients: '50 g jäst\n5 dl mjölk\n150 g smör\n1 dl socker\n1 tsk kardemumma\n13 dl vetemjöl\n\nFyllning:\n150 g smör\n1 dl socker\n1 msk kanel',
    instructions: 'Smält smöret och tillsätt mjölken. Värm till 37 grader.\nLös upp jästen i degvätskan och tillsätt övriga ingredienser.\nKnåda och låt jäsa 30 minuter.\nKavla ut, bred på fyllningen, rulla ihop och skär bitar.\nLåt jäsa 30 minuter, pensla med ägg och toppa med pärlsocker.\nGrädda i 225 grader i 8–10 minuter.',
    cookingTime: 120, servings: 30, difficulty: 'hard',
    category: 'Bakning', tags: ['Vegetariskt', 'Barnvänligt'], author: 'demo',
  },
  {
    title: 'Kladdkaka',
    description: 'Sveriges mest älskade kaka, kladdig i mitten.',
    ingredients: '100 g smör\n2 ägg\n2,5 dl socker\n1,5 dl vetemjöl\n4 msk kakao\n1 tsk vaniljsocker\nEn nypa salt',
    instructions: 'Sätt ugnen på 175 grader.\nSmält smöret.\nRör ner övriga ingredienser.\nHäll smeten i en smord form.\nGrädda mitt i ugnen 15–20 minuter.',
    cookingTime: 30, servings: 8, difficulty: 'easy',
    category: 'Dessert', tags: ['Vegetariskt', 'Barnvänligt', 'Snabbt'], author: 'kocken',
  },
];

const COMMENTS = [
  { recipe: 'Kladdkaka', author: 'demo', content: 'Bästa kladdkakan! Jag tog lite mindre socker.' },
  { recipe: 'Kladdkaka', author: 'kocken', content: 'Tack! Testa med flingsalt på toppen.' },
  { recipe: 'Kladdkaka', author: 'demo', content: 'Gjorde den igen till helgen, succé.' },
  { recipe: 'Krämig linsgryta', author: 'kocken', content: 'Supergod och billig. Lade till spenat.' },
  { recipe: 'Krämig linsgryta', author: 'kocken', content: 'Funkar fint att frysa också.' },
  { recipe: 'Kanelbullar', author: 'kocken', content: 'Lite pyssligt men värt det!' },
  { recipe: 'Pannkakor', author: 'demo', content: 'Barnen älskade dem med sylt.' },
];

const slugify = (text) =>
  text
    .toLowerCase()
    .replace(/å|ä/g, 'a')
    .replace(/ö/g, 'o')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

module.exports = async (strapi) => {
  if (process.env.SEED_DATA === 'false') return;

  const categoryCount = await strapi.documents('api::category.category').count();
  if (categoryCount > 0) return;

  strapi.log.info('[receptbanken] Lägger in exempeldata...');

  const categories = {};
  for (const c of CATEGORIES) {
    categories[c.name] = await strapi
      .documents('api::category.category')
      .create({ data: { ...c, slug: slugify(c.name) } });
  }

  const tags = {};
  for (const name of TAGS) {
    tags[name] = await strapi.documents('api::tag.tag').create({ data: { name } });
  }

  const authRole = await strapi
    .db.query('plugin::users-permissions.role')
    .findOne({ where: { type: 'authenticated' } });

  const users = {};
  for (const u of USERS) {
    let user = await strapi
      .db.query('plugin::users-permissions.user')
      .findOne({ where: { email: u.email } });
    if (!user) {
      user = await strapi.plugin('users-permissions').service('user').add({
        ...u,
        provider: 'local',
        confirmed: true,
        blocked: false,
        role: authRole.id,
      });
    }
    users[u.username] = user;
  }

  const recipes = {};
  for (const r of RECIPES) {
    recipes[r.title] = await strapi.documents('api::recipe.recipe').create({
      data: {
        ...r,
        category: categories[r.category].documentId,
        tags: r.tags.map((t) => tags[t].documentId),
        author: users[r.author].documentId,
      },
    });
  }

  for (const c of COMMENTS) {
    await strapi.documents('api::comment.comment').create({
      data: {
        content: c.content,
        recipe: recipes[c.recipe].documentId,
        author: users[c.author].documentId,
      },
    });
  }

  strapi.log.info('[receptbanken] Exempeldata klar (inloggning: demo@receptbanken.se / Demo1234).');
};
