import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from 'react';

export interface Recipe {
  idMeal: string;
  strMeal: string;
  strCategory: string;
  strArea: string;
  strMealThumb: string;
  strInstructions?: string;
  [key: string]: any;
}

export interface Ingredient {
  name: string;
  measure: string;
}

interface RecipeContextType {
  selectedRecipes: Recipe[];
  addRecipe: (recipe: Recipe) => void;
  removeRecipe: (recipeId: string) => void;
  isSelected: (recipeId: string) => boolean;
  totalIngredients: Ingredient[];
  clearAll: () => void;
}

const RecipeContext = createContext<RecipeContextType | undefined>(undefined);

export const useRecipeContext = () => {
  const context = useContext(RecipeContext);
  if (!context) {
    throw new Error('useRecipeContext must be used within a RecipeProvider');
  }
  return context;
};

interface RecipeProviderProps {
  children: ReactNode;
}

export const RecipeProvider: React.FC<RecipeProviderProps> = ({ children }) => {
  const [selectedRecipes, setSelectedRecipes] = useState<Recipe[]>(() => {
    const saved = localStorage.getItem('selectedRecipes');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('selectedRecipes', JSON.stringify(selectedRecipes));
  }, [selectedRecipes]);

  const addRecipe = (recipe: Recipe) => {
    console.log('Adding recipe:', recipe);
    if (!isSelected(recipe.idMeal)) {
      setSelectedRecipes([...selectedRecipes, recipe]);
    }
  };

  const removeRecipe = (recipeId: string) => {
    setSelectedRecipes(
      selectedRecipes.filter((recipe) => recipe.idMeal !== recipeId)
    );
  };

  const isSelected = (recipeId: string) => {
    return selectedRecipes.some((recipe) => recipe.idMeal === recipeId);
  };

  const clearAll = () => {
    setSelectedRecipes([]);
  };

  const totalIngredients = React.useMemo(() => {
    const ingredientsMap = new Map<string, Ingredient>();

    selectedRecipes.forEach((recipe) => {
      for (let i = 1; i <= 20; i++) {
        const ingredientKey = `strIngredient${i}`;
        const measureKey = `strMeasure${i}`;

        if (recipe[ingredientKey] && recipe[measureKey]) {
          const ingredientName = recipe[ingredientKey].trim();
          const measure = recipe[measureKey].trim();

          if (ingredientName && measure) {
            if (ingredientsMap.has(ingredientName)) {
              const existing = ingredientsMap.get(ingredientName)!;
              ingredientsMap.set(ingredientName, {
                name: ingredientName,
                measure: `${existing.measure}, ${measure} (${recipe.strMeal})`,
              });
            } else {
              ingredientsMap.set(ingredientName, {
                name: ingredientName,
                measure: `${measure} (${recipe.strMeal})`,
              });
            }
          }
        }
      }
    });

    return Array.from(ingredientsMap.values());
  }, [selectedRecipes]);

  const value = {
    selectedRecipes,
    addRecipe,
    removeRecipe,
    isSelected,
    totalIngredients,
    clearAll,
  };

  return (
    <RecipeContext.Provider value={value}>{children}</RecipeContext.Provider>
  );
};
