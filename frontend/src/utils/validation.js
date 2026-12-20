// Formulärvalidering som körs i klienten innan anrop skickas till Strapi.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRegister({ username, email, password, confirm }) {
  const errors = {};
  if (username.trim().length < 3) errors.username = 'Användarnamnet måste vara minst 3 tecken.';
  else if (!/^[\wåäöÅÄÖ.-]+$/.test(username.trim())) errors.username = 'Använd bara bokstäver, siffror, punkt, - och _.';
  if (!EMAIL_RE.test(email.trim())) errors.email = 'Ange en giltig e-postadress.';
  if (password.length < 8) errors.password = 'Lösenordet måste vara minst 8 tecken.';
  else if (!/\d/.test(password) || !/[a-zA-Z]/.test(password)) errors.password = 'Lösenordet måste innehålla både bokstäver och siffror.';
  if (confirm !== password) errors.confirm = 'Lösenorden matchar inte.';
  return errors;
}

// Validering i klienten så att användaren får feedback direkt.
// Servern validerar också, så felen därifrån visas om något slinker igenom.
export function validateRecipe(values) {
  const errors = {};
  const title = values.title.trim();
  if (title.length < 3) errors.title = 'Titeln måste vara minst 3 tecken.';
  else if (title.length > 100) errors.title = 'Titeln får vara högst 100 tecken.';

  if (!values.description.trim()) errors.description = 'Skriv en kort beskrivning.';
  else if (values.description.length > 500) errors.description = 'Beskrivningen får vara högst 500 tecken.';

  if (!values.ingredients.trim()) errors.ingredients = 'Lägg till minst en ingrediens.';
  if (!values.instructions.trim()) errors.instructions = 'Beskriv hur man gör.';

  const time = Number(values.cookingTime);
  if (!Number.isInteger(time) || time < 1 || time > 1440) {
    errors.cookingTime = 'Ange tid i hela minuter (1–1440).';
  }
  const servings = Number(values.servings);
  if (!Number.isInteger(servings) || servings < 1 || servings > 50) {
    errors.servings = 'Ange antal portioner (1–50).';
  }
  if (!values.category) errors.category = 'Välj en kategori.';
  return errors;
}

