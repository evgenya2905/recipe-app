import { useQuery } from '@tanstack/react-query';
import {
  Box,
  Pagination,
  CircularProgress,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  SelectChangeEvent,
  Typography,
  TextField,
  InputAdornment,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { CardRecipe } from '../components';
import { useState, useCallback, useMemo, useEffect } from 'react';

interface Recipe {
  idMeal: string;
  strMeal: string;
  strCategory: string;
  strArea: string;
  strMealThumb: string;
}

interface CategoryResponse {
  meals: { strCategory: string }[];
}

interface SearchResponse {
  meals: Recipe[] | null;
}

//я знайшла тільки такий спосіб дістати з Api всі рецепти, адже по-іншому показує тільки 25
const api = {
  async fetchRecipes(): Promise<Recipe[]> {
    const letters = 'abcdefghijklmnopqrstuvwxyz';
    let allRecipes: Recipe[] = [];

    const promises = letters.split('').map(async (letter) => {
      try {
        const url = `https://www.themealdb.com/api/json/v1/1/search.php?f=${letter}`;
        const res = await fetch(url);
        const data = await res.json();
        return data.meals || [];
      } catch (error) {
        console.error(`Error fetching recipes for letter ${letter}:`, error);
        return [];
      }
    });

    const results = await Promise.all(promises);
    results.forEach((meals) => {
      allRecipes = [...allRecipes, ...meals];
    });

    return allRecipes;
  },

  async fetchCategories(): Promise<string[]> {
    try {
      const url = 'https://www.themealdb.com/api/json/v1/1/list.php?c=list';
      const res = await fetch(url);
      const data: CategoryResponse = await res.json();
      return data.meals.map((category) => category.strCategory);
    } catch (error) {
      console.error('Error fetching categories:', error);
      return [];
    }
  },

  async searchRecipes(query: string): Promise<Recipe[]> {
    try {
      const url = `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(query)}`;
      const res = await fetch(url);
      const data: SearchResponse = await res.json();
      return data.meals || [];
    } catch (error) {
      console.error('Error searching recipes:', error);
      return [];
    }
  },
};

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
}

export const ListRecipe = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState('');

  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  const { data: recipes = [], isLoading: isLoadingAllRecipes } = useQuery<
    Recipe[]
  >({
    queryKey: ['recipes'],
    queryFn: api.fetchRecipes,
    staleTime: 5 * 60 * 1000,
    enabled: !debouncedSearchTerm,
  });

  const {
    data: searchResults = [],
    isLoading: isLoadingSearch,
    error: searchError,
  } = useQuery<Recipe[]>({
    queryKey: ['recipes', 'search', debouncedSearchTerm],
    queryFn: () => api.searchRecipes(debouncedSearchTerm),
    staleTime: 2 * 60 * 1000,
    enabled: debouncedSearchTerm.length > 0,
  });

  const { data: categories = [] } = useQuery<string[]>({
    queryKey: ['categories'],
    queryFn: api.fetchCategories,
    staleTime: 10 * 60 * 1000,
  });

  const currentRecipes = debouncedSearchTerm ? searchResults : recipes;
  const isLoading = debouncedSearchTerm ? isLoadingSearch : isLoadingAllRecipes;
  const error = searchError;

  const filteredRecipes = useMemo(() => {
    if (!currentRecipes) return [];
    return selectedCategory === ''
      ? currentRecipes
      : currentRecipes.filter(
          (recipe) => recipe.strCategory === selectedCategory
        );
  }, [currentRecipes, selectedCategory]);

  const recipesPerPage = 8;

  const totalPages = useMemo(
    () =>
      Math.max(1, Math.ceil((filteredRecipes.length || 0) / recipesPerPage)),
    [filteredRecipes, recipesPerPage]
  );

  const currentPageData = useMemo(
    () =>
      filteredRecipes.slice((page - 1) * recipesPerPage, page * recipesPerPage),
    [filteredRecipes, page, recipesPerPage]
  );

  const handleCategoryChange = useCallback((event: SelectChangeEvent) => {
    setSelectedCategory(event.target.value);
    setPage(1);
  }, []);

  const handleChangePage = useCallback(
    (_: React.ChangeEvent<unknown>, value: number) => {
      setPage(value);
    },
    []
  );

  const handleSearchChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setSearchTerm(event.target.value);
      setPage(1);
    },
    []
  );

  if (error) {
    return (
      <Typography color="error" variant="h6">
        Data loading error: {(error as Error).message}
      </Typography>
    );
  }

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          gap: 2,
          mb: 3,
          ml: 3,
          mr: 3,
          alignItems: { xs: 'stretch', sm: 'flex-end' },
        }}
      >
        <TextField
          label="Recipe search"
          variant="outlined"
          fullWidth
          value={searchTerm}
          onChange={handleSearchChange}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
          sx={{ flexGrow: 1 }}
        />

        <FormControl sx={{ minWidth: { xs: '100%', sm: 200 } }}>
          <InputLabel id="category-select-label">Category</InputLabel>
          <Select
            labelId="category-select-label"
            id="category-select"
            value={selectedCategory}
            label="Category"
            onChange={handleCategoryChange}
          >
            <MenuItem value="">All categories</MenuItem>
            {categories.map((category) => (
              <MenuItem key={category} value={category}>
                {category}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', marginY: 4 }}>
          <CircularProgress />
        </Box>
      ) : currentPageData.length > 0 ? (
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '1rem',
            justifyContent: 'center',
            mb: 3,
          }}
        >
          {currentPageData.map((recipe) => (
            <CardRecipe
              key={recipe.idMeal}
              title={recipe.strMeal}
              image={recipe.strMealThumb}
              category={recipe.strCategory}
              area={recipe.strArea}
            />
          ))}
        </Box>
      ) : (
        <Typography align="center" variant="h6" sx={{ marginY: 4 }}>
          {debouncedSearchTerm
            ? `No recipes found for the request "${debouncedSearchTerm}"`
            : 'No recipes found'}
        </Typography>
      )}

      {filteredRecipes.length > 0 && (
        <Pagination
          count={totalPages}
          page={page}
          onChange={handleChangePage}
          color="primary"
          sx={{ display: 'flex', justifyContent: 'center', marginTop: '1rem' }}
        />
      )}
    </>
  );
};
