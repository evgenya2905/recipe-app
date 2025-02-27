import {
  Typography,
  Box,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  IconButton,
  Button,
  Divider,
  Card,
  CardContent,
  Stack,
  Alert,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';

import { Link as RouterLink } from 'react-router';
import { useRecipeContext } from '../context';

export const SelectedRecipes = () => {
  const { selectedRecipes, removeRecipe, totalIngredients, clearAll } =
    useRecipeContext();

  if (selectedRecipes.length === 0) {
    return (
      <Box sx={{ width: '100%', maxWidth: 'md', mx: 'auto', mt: 4 }}>
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h5" gutterBottom>
            You have no selected recipes
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Add recipes to your selection to see them here and get a list of
            required ingredients.
          </Typography>
          <Button
            variant="contained"
            component={RouterLink}
            to="/"
            sx={{ mt: 2 }}
          >
            Return to recipes
          </Button>
        </Paper>
      </Box>
    );
  }

  return (
    <Box sx={{ width: '100%', maxWidth: 'lg', mx: 'auto' }}>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        marginBottom={3}
      >
        <Typography variant="h4">Selected Recipes</Typography>
        <Button
          variant="outlined"
          color="error"
          onClick={clearAll}
          startIcon={<DeleteIcon />}
        >
          Clear All
        </Button>
      </Stack>

      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          gap: 3,
        }}
      >
        <Box sx={{ flex: { xs: '1 1 100%', md: '1 1 58%' } }}>
          <Paper sx={{ p: 2, mb: 3 }}>
            <Typography variant="h5" gutterBottom>
              Recipes ({selectedRecipes.length})
            </Typography>
            <List>
              {selectedRecipes.map((recipe) => (
                <ListItem
                  key={recipe.idMeal}
                  component={Paper}
                  variant="outlined"
                  sx={{ mb: 1, borderRadius: 1, position: 'relative', pr: 16 }}
                >
                  <ListItemAvatar>
                    <Avatar
                      src={recipe.strMealThumb}
                      alt={recipe.strMeal}
                      variant="rounded"
                      sx={{ width: 56, height: 56 }}
                    />
                  </ListItemAvatar>
                  <ListItemText
                    primary={recipe.strMeal}
                    secondary={`${recipe.strCategory} | ${recipe.strArea}`}
                    sx={{ ml: 1 }}
                  />
                  <Stack
                    direction="row"
                    spacing={1}
                    sx={{
                      position: 'absolute',
                      right: 8,
                      top: '50%',
                      transform: 'translateY(-50%)',
                    }}
                  >
                    <Button
                      size="small"
                      component={RouterLink}
                      to={`/detail/${encodeURIComponent(recipe.strMeal)}`}
                    >
                      Details
                    </Button>
                    <IconButton
                      edge="end"
                      aria-label="delete"
                      onClick={() => removeRecipe(recipe.idMeal)}
                      color="error"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Stack>
                </ListItem>
              ))}
            </List>
          </Paper>
        </Box>

        <Box sx={{ flex: { xs: '1 1 100%', md: '1 1 42%' } }}>
          <Card sx={{ position: 'sticky', top: 16 }}>
            <CardContent>
              <Typography variant="h5" gutterBottom>
                Shopping List
              </Typography>
              <Alert severity="info" sx={{ mb: 2 }}>
                Complete list of all ingredients for selected recipes
              </Alert>
              <Divider sx={{ mb: 2 }} />

              {totalIngredients.length > 0 ? (
                <List dense>
                  {totalIngredients.map((item, index) => (
                    <ListItem key={index}>
                      <ListItemText
                        primary={item.name}
                        secondary={item.measure}
                      />
                    </ListItem>
                  ))}
                </List>
              ) : (
                <Typography color="text.secondary">
                  Could not find ingredients for selected recipes
                </Typography>
              )}
            </CardContent>
          </Card>
        </Box>
      </Box>
    </Box>
  );
};
