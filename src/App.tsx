import { Routes, Route } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CssBaseline, Box } from '@mui/material';
import { DetailRecipe, ListRecipe, SelectedRecipes } from './pages';
import { Navigation } from './components/Navigation';
import { RecipeProvider } from './context/RecipeContext';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RecipeProvider>
        <CssBaseline />
        <Box sx={{ width: '100%' }}>
          <Navigation />
          <Box sx={{ width: '100%', padding: { xs: 2, sm: 3 } }}>
            <Routes>
              <Route path="/" element={<ListRecipe />} />
              <Route path="/selected" element={<SelectedRecipes />} />
              <Route path="/detail/:title" element={<DetailRecipe />} />
            </Routes>
          </Box>
        </Box>
      </RecipeProvider>
    </QueryClientProvider>
  );
}

export default App;
