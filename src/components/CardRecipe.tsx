import {
  Card,
  CardContent,
  CardMedia,
  Typography,
  Button,
  CardActions,
} from '@mui/material';
import { Link as RouterLink } from 'react-router';

interface CardRecipeProps {
  title: string;
  image: string;
  category: string;
  area: string;
}

export const CardRecipe = ({
  title,
  image,
  category,
  area,
}: CardRecipeProps) => {
  return (
    <Card sx={{ maxWidth: 345, width: '100%' }}>
      <CardMedia component="img" height="194" image={image} alt={title} />
      <CardContent>
        <Typography variant="h6" component="div" noWrap>
          {title}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {category} | {area}
        </Typography>
      </CardContent>
      <CardActions>
        <Button
          size="small"
          component={RouterLink}
          to={`/detail/${encodeURIComponent(title)}`}
        >
          View Details
        </Button>
      </CardActions>
    </Card>
  );
};
