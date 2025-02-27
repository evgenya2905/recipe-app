import { AppBar, Toolbar, Typography, Button, Badge } from '@mui/material';
import { Link as RouterLink } from 'react-router';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import { useRecipeContext } from '../context';

export const Navigation = () => {
  const { selectedRecipes } = useRecipeContext();

  return (
    <AppBar
      position="static"
      sx={{ marginBottom: 3, paddingLeft: 4, paddingRight: 4 }}
    >
      <Toolbar>
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          Recipe App
        </Typography>
        <Button
          color="inherit"
          component={RouterLink}
          to="/"
          sx={{ paddingRight: 4 }}
        >
          Home
        </Button>
        <Button
          color="inherit"
          component={RouterLink}
          to="/selected"
          startIcon={
            <Badge badgeContent={selectedRecipes.length} color="error">
              <ReceiptLongIcon />
            </Badge>
          }
        >
          Selected Recipes
        </Button>
      </Toolbar>
    </AppBar>
  );
};
