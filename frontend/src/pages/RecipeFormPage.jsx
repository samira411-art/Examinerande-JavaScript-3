import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { categoriesApi, recipesApi, tagsApi } from '../api/recipes';
import FormField from '../components/FormField';
import { ErrorMessage, Loading } from '../components/Status';
import { useAuth } from '../context/AuthContext';
import { validateRecipe } from '../utils/validation';

const EMPTY = {
  title: '',
  description: '',
  ingredients: '',
  instructions: '',
  cookingTime: '',
  servings: '',
  difficulty: 'easy',
  category: '',
  tags: [],
};

export default function RecipeFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const { user } = useAuth();
  const navigate = useNavigate();

  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [submitError, setSubmitError] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.all([categoriesApi.list(), tagsApi.list(), isEdit ? recipesApi.get(id) : null])
      .then(([cats, tagList, recipe]) => {
        if (cancelled) return;
        setCategories(cats);
        setTags(tagList);
        if (recipe) {
          if (recipe.author?.id !== user.id) {
            setLoadError(new Error('Du kan bara redigera dina egna recept.'));
            return;
          }
          setValues({
            title: recipe.title,
            description: recipe.description,
            ingredients: recipe.ingredients,
            instructions: recipe.instructions,
            cookingTime: String(recipe.cookingTime),
            servings: String(recipe.servings),
            difficulty: recipe.difficulty,
            category: recipe.category?.documentId || '',
            tags: recipe.tags.map((t) => t.documentId),
          });
        }
      })
      .catch((err) => !cancelled && setLoadError(err))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [id, isEdit, user.id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((err) => ({ ...err, [name]: undefined }));
  };

  const toggleTag = (tagId) =>
    setValues((v) => ({
      ...v,
      tags: v.tags.includes(tagId) ? v.tags.filter((t) => t !== tagId) : [...v.tags, tagId],
    }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError(null);
    const validation = validateRecipe(values);
    setErrors(validation);
    if (Object.keys(validation).length) return;

    const payload = {
      ...values,
      title: values.title.trim(),
      description: values.description.trim(),
      cookingTime: Number(values.cookingTime),
      servings: Number(values.servings),
    };

    setSaving(true);
    try {
      const saved = isEdit ? await recipesApi.update(id, payload) : await recipesApi.create(payload);
      navigate(`/recept/${saved.documentId}`);
    } catch (err) {
      // Koppla Strapis fältfel till rätt fält i formuläret.
      const fieldErrors = {};
      err.details?.forEach((d) => {
        if (d.path?.[0]) fieldErrors[d.path[0]] = d.message;
      });
      setErrors(fieldErrors);
      setSubmitError(err);
      setSaving(false);
    }
  };

  if (loading) return <Loading />;
  if (loadError) {
    return (
      <div className="container narrow">
        <ErrorMessage error={loadError} />
        <Link to="/">← Till startsidan</Link>
      </div>
    );
  }

  return (
    <div className="container narrow">
      <h1>{isEdit ? 'Redigera recept' : 'Nytt recept'}</h1>
      <form className="panel form" onSubmit={handleSubmit} noValidate>
        <FormField id="title" label="Titel *" value={values.title} onChange={handleChange} error={errors.title} maxLength={100} />
        <FormField
          id="description"
          label="Kort beskrivning *"
          as="textarea"
          rows={2}
          value={values.description}
          onChange={handleChange}
          error={errors.description}
          hint={`${values.description.length}/500 tecken`}
        />

        <div className="row">
          <FormField id="cookingTime" label="Tid (minuter) *" type="number" min="1" value={values.cookingTime} onChange={handleChange} error={errors.cookingTime} />
          <FormField id="servings" label="Portioner *" type="number" min="1" value={values.servings} onChange={handleChange} error={errors.servings} />
          <FormField id="difficulty" label="Svårighetsgrad" as="select" value={values.difficulty} onChange={handleChange}>
            <option value="easy">Lätt</option>
            <option value="medium">Medel</option>
            <option value="hard">Svår</option>
          </FormField>
        </div>

        <FormField id="category" label="Kategori *" as="select" value={values.category} onChange={handleChange} error={errors.category}>
          <option value="">Välj kategori...</option>
          {categories.map((c) => (
            <option key={c.documentId} value={c.documentId}>{c.name}</option>
          ))}
        </FormField>

        <fieldset className="field">
          <legend>Taggar</legend>
          <div className="checkboxes">
            {tags.map((t) => (
              <label key={t.documentId} className="checkbox">
                <input type="checkbox" checked={values.tags.includes(t.documentId)} onChange={() => toggleTag(t.documentId)} />
                {t.name}
              </label>
            ))}
          </div>
        </fieldset>

        <FormField
          id="ingredients"
          label="Ingredienser *"
          as="textarea"
          rows={6}
          value={values.ingredients}
          onChange={handleChange}
          error={errors.ingredients}
          hint="En ingrediens per rad. Avsluta en rad med : för att göra en rubrik."
        />
        <FormField
          id="instructions"
          label="Gör så här *"
          as="textarea"
          rows={8}
          value={values.instructions}
          onChange={handleChange}
          error={errors.instructions}
          hint="Ett steg per rad."
        />

        <ErrorMessage error={submitError} />
        <div className="actions">
          <button className="btn" disabled={saving}>
            {saving ? 'Sparar...' : isEdit ? 'Spara ändringar' : 'Publicera recept'}
          </button>
          <Link to={isEdit ? `/recept/${id}` : '/'} className="btn btn--ghost">Avbryt</Link>
        </div>
      </form>
    </div>
  );
}
