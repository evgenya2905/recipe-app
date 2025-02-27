import { useParams, useNavigate } from 'react-router';
import {
  Typography,
  Box,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Button,
  Paper,
  Stack,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import RestaurantIcon from '@mui/icons-material/Restaurant';
import BookmarkAddIcon from '@mui/icons-material/BookmarkAdd';
import BookmarkRemoveIcon from '@mui/icons-material/BookmarkRemove';
import { useRecipeContext } from '../context/RecipeContext';

interface Recipe {
  idMeal: string;
  strMeal: string;
  strCategory: string;
  strArea: string;
  strMealThumb: string;
  strInstructions: string;
  [key: string]: any;
}

const api = {
  async fetchRecipeByName(title: string): Promise<Recipe[]> {
    try {
      const url = `https://www.themealdb.com/api/json/v1/1/search.php?s=${title}`;
      const res = await fetch(url);
      const data = await res.json();
      return data.meals || [];
    } catch (error) {
      console.error(`Error fetching recipe: ${title}`, error);
      return [];
    }
  },
};

export const DetailRecipe = () => {
  const { title } = useParams();
  const navigate = useNavigate();
  const { addRecipe, removeRecipe, isSelected } = useRecipeContext();

  const {
    data: recipe,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['recipe', title],
    queryFn: () => api.fetchRecipeByName(title!),
    enabled: !!title,
  });

  if (isLoading) return <Typography>Loading...</Typography>;
  if (error) return <Typography>Error loading recipe</Typography>;

  const meal = recipe?.[0];

  if (!meal) {
    return <Typography>No recipe found</Typography>;
  }

  const ingredients = Array.from({ length: 20 }, (_, i) => ({
    ingredient: meal[`strIngredient${i + 1}`],
    measure: meal[`strMeasure${i + 1}`],
  }))
    .filter(({ ingredient, measure }) => ingredient && measure)
    .map(({ ingredient, measure }) => `${ingredient} - ${measure}`);

  const recipeIsSelected = isSelected(meal.idMeal);

  const handleToggleSelect = () => {
    if (recipeIsSelected) {
      removeRecipe(meal.idMeal);
    } else {
      addRecipe(meal);
    }
  };

  return (
    <Paper
      elevation={3}
      sx={{
        padding: { xs: 2, sm: 3, md: 4 },
        width: '100%',
        maxWidth: '100%',
        margin: '0 auto',
        backgroundColor: '#fcfcfc',
      }}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'stretch', sm: 'center' }}
        marginBottom={3}
        gap={2}
      >
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate(-1)}
          fullWidth={false}
          sx={{ minWidth: '120px' }}
        >
          Go Back
        </Button>
        <Button
          variant={recipeIsSelected ? 'outlined' : 'contained'}
          color={recipeIsSelected ? 'error' : 'primary'}
          startIcon={
            recipeIsSelected ? <BookmarkRemoveIcon /> : <BookmarkAddIcon />
          }
          onClick={handleToggleSelect}
          fullWidth={false}
          sx={{ minWidth: '180px' }}
        >
          {recipeIsSelected ? 'Remove from Selected' : 'Add to Selected'}
        </Button>
      </Stack>

      <Box sx={{ textAlign: 'center', marginBottom: 3 }}>
        <Typography
          variant="h4"
          gutterBottom
          sx={{ fontWeight: 'bold', color: '#333' }}
        >
          {meal.strMeal}
        </Typography>
        {
          <img
            src={meal.strMealThumb}
            alt={meal.strMeal}
            style={{
              width: '20%',
              objectFit: 'cover',
              borderRadius: '12px',
              marginBottom: '20px',
              boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
            }}
          />
        }
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            gap: 3,
            flexWrap: 'wrap',
            backgroundColor: '#f5f5f5',
            padding: 2,
            borderRadius: '8px',
          }}
        >
          <Typography variant="subtitle1" sx={{ fontWeight: '500' }}>
            <span style={{ fontWeight: 'bold' }}>Category:</span>{' '}
            {meal.strCategory}
          </Typography>
          <Typography variant="subtitle1" sx={{ fontWeight: '500' }}>
            <span style={{ fontWeight: 'bold' }}>Area:</span> {meal.strArea}
          </Typography>
        </Box>
      </Box>

      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          gap: 4,
        }}
      >
        <Box sx={{ flex: 1 }}>
          <Typography
            variant="h5"
            gutterBottom
            sx={{
              fontWeight: 'bold',
              paddingBottom: 1,
              borderBottom: '2px solid #3f51b5',
              marginBottom: 2,
            }}
          >
            Ingredients
          </Typography>
          <List sx={{ backgroundColor: '#f9f9f9', borderRadius: '8px', mb: 4 }}>
            {ingredients.map((item, index) => (
              <ListItem
                key={index}
                sx={{
                  py: 1,
                  borderBottom:
                    index < ingredients.length - 1 ? '1px solid #eee' : 'none',
                }}
              >
                <ListItemIcon>
                  <RestaurantIcon color="primary" />
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Typography sx={{ fontWeight: '500' }}>{item}</Typography>
                  }
                />
              </ListItem>
            ))}
          </List>
        </Box>

        <Box sx={{ flex: 1 }}>
          <Typography
            variant="h5"
            gutterBottom
            sx={{
              fontWeight: 'bold',
              paddingBottom: 1,
              borderBottom: '2px solid #3f51b5',
              marginBottom: 2,
            }}
          >
            Instructions
          </Typography>
          <Typography
            sx={{
              textAlign: 'left',
              whiteSpace: 'pre-line',
              lineHeight: 1.7,
              backgroundColor: '#f9f9f9',
              padding: 3,
              borderRadius: '8px',
              boxShadow: 'inset 0 0 5px rgba(0,0,0,0.05)',
            }}
          >
            {meal.strInstructions}
          </Typography>
        </Box>
      </Box>
    </Paper>
  );
};
