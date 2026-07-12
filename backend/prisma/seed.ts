import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Clear existing data
  await prisma.mealItem.deleteMany();
  await prisma.mealPlan.deleteMany();
  await prisma.favorite.deleteMany();
  await prisma.ingredient.deleteMany();
  await prisma.nutrition.deleteMany();
  await prisma.recipe.deleteMany();
  await prisma.user.deleteMany();

  // Create Users (password: password123)
  const passwordHash = await bcrypt.hash("password123", 10);

  const testUser = await prisma.user.create({
    data: {
      name: "Test User",
      email: "test@example.com",
      password: passwordHash,
      dietaryPreference: "NONE",
      dietaryRestrictions: JSON.stringify([]),
      age: 28,
      gender: "MALE",
      height: 175,
      weight: 75,
      activityLevel: "MODERATELY_ACTIVE",
      goal: "MAINTAIN",
    },
  });

  const chefAlice = await prisma.user.create({
    data: {
      name: "Chef Alice",
      email: "alice@example.com",
      password: passwordHash,
      dietaryPreference: "VEGETARIAN",
      dietaryRestrictions: JSON.stringify(["Nuts"]),
      age: 32,
      gender: "FEMALE",
      height: 165,
      weight: 60,
      activityLevel: "LIGHTLY_ACTIVE",
      goal: "MAINTAIN",
    },
  });

  const bakerBob = await prisma.user.create({
    data: {
      name: "Baker Bob",
      email: "bob@example.com",
      password: passwordHash,
      dietaryPreference: "KETO",
      dietaryRestrictions: JSON.stringify(["Dairy", "Gluten"]),
      age: 35,
      gender: "MALE",
      height: 180,
      weight: 85,
      activityLevel: "VERY_ACTIVE",
      goal: "LOSE",
    },
  });

  const users = [testUser, chefAlice, bakerBob];

  // 30 Recipes — difficulty uses EASY | MEDIUM | HARD
  const recipesData = [
    {
      title: "Avocado Toast",
      description: "Crispy toast topped with creamy mashed avocado, salt, pepper, and a drizzle of olive oil.",
      prepTime: 5, cookTime: 5, difficulty: "EASY", servings: 1,
      category: "Breakfast", isVegetarian: true,
      instructions: "1. Toast the slices of bread until golden brown.\n2. Mash the avocado with salt and pepper.\n3. Spread over toast.\n4. Drizzle with olive oil.",
      authorIdx: 0,
      ingredients: [
        { name: "Avocado", quantity: 1, unit: "pcs" },
        { name: "Bread Slices", quantity: 2, unit: "pcs" },
        { name: "Olive Oil", quantity: 1, unit: "tsp" },
        { name: "Salt & Pepper", quantity: 1, unit: "pinch" }
      ],
      nutrition: { calories: 290, protein: 6, carbohydrates: 32, fat: 16, fiber: 8, sugar: 3 }
    },
    {
      title: "Banana Pancakes",
      description: "Fluffy pancakes made with ripe bananas, eggs, and cinnamon.",
      prepTime: 10, cookTime: 10, difficulty: "EASY", servings: 2,
      category: "Breakfast", isVegetarian: true,
      instructions: "1. Mash bananas.\n2. Whisk in eggs and cinnamon.\n3. Cook on a greased skillet until bubbles form, then flip.",
      authorIdx: 1,
      ingredients: [
        { name: "Ripe Bananas", quantity: 2, unit: "pcs" },
        { name: "Eggs", quantity: 2, unit: "pcs" },
        { name: "Cinnamon", quantity: 0.5, unit: "tsp" },
        { name: "Butter", quantity: 1, unit: "tbsp" }
      ],
      nutrition: { calories: 310, protein: 12, carbohydrates: 48, fat: 9, fiber: 5, sugar: 22 }
    },
    {
      title: "Berry Smoothie Bowl",
      description: "A thick smoothie bowl loaded with mixed berries, topped with granola and chia seeds.",
      prepTime: 5, cookTime: 0, difficulty: "EASY", servings: 1,
      category: "Breakfast", isVegetarian: true,
      instructions: "1. Blend frozen berries, banana, and almond milk.\n2. Pour into a bowl.\n3. Top with granola and chia seeds.",
      authorIdx: 0,
      ingredients: [
        { name: "Frozen Mixed Berries", quantity: 150, unit: "g" },
        { name: "Banana", quantity: 1, unit: "pcs" },
        { name: "Almond Milk", quantity: 120, unit: "ml" },
        { name: "Granola", quantity: 30, unit: "g" },
        { name: "Chia Seeds", quantity: 1, unit: "tbsp" }
      ],
      nutrition: { calories: 340, protein: 7, carbohydrates: 62, fat: 8, fiber: 12, sugar: 28 }
    },
    {
      title: "Scrambled Eggs with Spinach",
      description: "High-protein scrambled eggs folded with fresh baby spinach and feta cheese.",
      prepTime: 5, cookTime: 5, difficulty: "EASY", servings: 1,
      category: "Breakfast", isVegetarian: true,
      instructions: "1. Whisk eggs with salt and pepper.\n2. Saute spinach in butter.\n3. Add eggs and stir gently until cooked.\n4. Stir in feta before serving.",
      authorIdx: 2,
      ingredients: [
        { name: "Eggs", quantity: 3, unit: "pcs" },
        { name: "Baby Spinach", quantity: 50, unit: "g" },
        { name: "Feta Cheese", quantity: 30, unit: "g" },
        { name: "Butter", quantity: 1, unit: "tsp" }
      ],
      nutrition: { calories: 280, protein: 21, carbohydrates: 3, fat: 20, fiber: 1, sugar: 1 }
    },
    {
      title: "French Toast",
      description: "Classic French toast with brioche bread, custard dip, and maple syrup.",
      prepTime: 10, cookTime: 15, difficulty: "MEDIUM", servings: 3,
      category: "Breakfast", isVegetarian: true,
      instructions: "1. Whisk eggs, milk, vanilla, and cinnamon.\n2. Dip brioche slices.\n3. Fry in butter until golden.\n4. Serve with maple syrup.",
      authorIdx: 1,
      ingredients: [
        { name: "Brioche Bread Slices", quantity: 6, unit: "pcs" },
        { name: "Eggs", quantity: 3, unit: "pcs" },
        { name: "Whole Milk", quantity: 120, unit: "ml" },
        { name: "Vanilla Extract", quantity: 1, unit: "tsp" },
        { name: "Butter", quantity: 2, unit: "tbsp" }
      ],
      nutrition: { calories: 420, protein: 14, carbohydrates: 54, fat: 16, fiber: 2, sugar: 18 }
    },
    {
      title: "Chicken Caesar Salad",
      description: "Romaine lettuce, grilled chicken, croutons, and Caesar dressing.",
      prepTime: 15, cookTime: 10, difficulty: "EASY", servings: 2,
      category: "Lunch", isVegetarian: false,
      instructions: "1. Season and grill chicken breast.\n2. Chop romaine and place in a bowl.\n3. Add sliced chicken, croutons, parmesan.\n4. Toss with Caesar dressing.",
      authorIdx: 0,
      ingredients: [
        { name: "Chicken Breast", quantity: 300, unit: "g" },
        { name: "Romaine Lettuce", quantity: 1, unit: "head" },
        { name: "Croutons", quantity: 50, unit: "g" },
        { name: "Parmesan Cheese", quantity: 20, unit: "g" },
        { name: "Caesar Dressing", quantity: 3, unit: "tbsp" }
      ],
      nutrition: { calories: 480, protein: 38, carbohydrates: 15, fat: 29, fiber: 3, sugar: 2 }
    },
    {
      title: "Quinoa Salad Bowl",
      description: "Nourishing quinoa with cucumber, cherry tomatoes, and lemon vinaigrette.",
      prepTime: 10, cookTime: 15, difficulty: "EASY", servings: 2,
      category: "Lunch", isVegetarian: true,
      instructions: "1. Cook quinoa and cool.\n2. Chop cucumber, tomatoes, and parsley.\n3. Combine and drizzle with olive oil and lemon.",
      authorIdx: 1,
      ingredients: [
        { name: "Quinoa", quantity: 100, unit: "g" },
        { name: "Cucumber", quantity: 1, unit: "pcs" },
        { name: "Cherry Tomatoes", quantity: 150, unit: "g" },
        { name: "Olive Oil", quantity: 2, unit: "tbsp" },
        { name: "Lemon", quantity: 1, unit: "pcs" }
      ],
      nutrition: { calories: 320, protein: 8, carbohydrates: 44, fat: 13, fiber: 6, sugar: 4 }
    },
    {
      title: "Tomato Basil Soup",
      description: "Creamy tomato soup with fresh basil, perfect with grilled cheese.",
      prepTime: 10, cookTime: 25, difficulty: "EASY", servings: 4,
      category: "Lunch", isVegetarian: true,
      instructions: "1. Saute onion and garlic in olive oil.\n2. Add tomatoes and broth; simmer 15 min.\n3. Add basil and cream.\n4. Blend until smooth.",
      authorIdx: 0,
      ingredients: [
        { name: "Canned Crushed Tomatoes", quantity: 800, unit: "g" },
        { name: "Vegetable Broth", quantity: 500, unit: "ml" },
        { name: "Heavy Cream", quantity: 60, unit: "ml" },
        { name: "Onion", quantity: 1, unit: "pcs" },
        { name: "Fresh Basil", quantity: 1, unit: "handful" }
      ],
      nutrition: { calories: 180, protein: 3, carbohydrates: 16, fat: 12, fiber: 3, sugar: 9 }
    },
    {
      title: "Turkey Club Sandwich",
      description: "Double-decker sandwich with turkey, crispy bacon, lettuce, tomato, and mayo.",
      prepTime: 10, cookTime: 5, difficulty: "EASY", servings: 1,
      category: "Lunch", isVegetarian: false,
      instructions: "1. Toast bread and cook bacon until crispy.\n2. Spread mayo.\n3. Layer turkey, bacon, lettuce, tomato.\n4. Cut diagonally and secure with toothpicks.",
      authorIdx: 2,
      ingredients: [
        { name: "Turkey Breast Slices", quantity: 100, unit: "g" },
        { name: "Bacon Slices", quantity: 3, unit: "pcs" },
        { name: "White Bread Slices", quantity: 3, unit: "pcs" },
        { name: "Tomato", quantity: 0.5, unit: "pcs" },
        { name: "Mayonnaise", quantity: 1, unit: "tbsp" }
      ],
      nutrition: { calories: 540, protein: 28, carbohydrates: 38, fat: 30, fiber: 2, sugar: 4 }
    },
    {
      title: "Mediterranean Chickpea Wrap",
      description: "Healthy wrap with chickpeas, hummus, cucumber, and tzatziki.",
      prepTime: 10, cookTime: 0, difficulty: "EASY", servings: 2,
      category: "Lunch", isVegetarian: true,
      instructions: "1. Mash chickpeas slightly.\n2. Spread hummus on tortillas.\n3. Top with chickpeas, cucumber, tomatoes, tzatziki.\n4. Roll tightly.",
      authorIdx: 1,
      ingredients: [
        { name: "Canned Chickpeas", quantity: 240, unit: "g" },
        { name: "Tortillas", quantity: 2, unit: "pcs" },
        { name: "Hummus", quantity: 4, unit: "tbsp" },
        { name: "Cucumber", quantity: 0.5, unit: "pcs" },
        { name: "Tzatziki", quantity: 2, unit: "tbsp" }
      ],
      nutrition: { calories: 380, protein: 12, carbohydrates: 58, fat: 11, fiber: 9, sugar: 5 }
    },
    {
      title: "Grilled Salmon with Asparagus",
      description: "Fresh salmon fillet grilled to perfection with garlic asparagus.",
      prepTime: 10, cookTime: 15, difficulty: "MEDIUM", servings: 2,
      category: "Dinner", isVegetarian: false,
      instructions: "1. Season salmon with lemon, salt, and dill.\n2. Toss asparagus in olive oil and garlic.\n3. Roast asparagus 12 min; grill salmon 5-6 min per side.\n4. Serve with lemon wedges.",
      authorIdx: 0,
      ingredients: [
        { name: "Salmon Fillet", quantity: 300, unit: "g" },
        { name: "Asparagus", quantity: 250, unit: "g" },
        { name: "Olive Oil", quantity: 1, unit: "tbsp" },
        { name: "Lemon", quantity: 1, unit: "pcs" },
        { name: "Garlic Cloves", quantity: 2, unit: "pcs" }
      ],
      nutrition: { calories: 420, protein: 36, carbohydrates: 6, fat: 28, fiber: 3, sugar: 1 }
    },
    {
      title: "Spaghetti Bolognese",
      description: "Italian classic spaghetti in a rich slow-simmered beef and tomato sauce.",
      prepTime: 15, cookTime: 45, difficulty: "MEDIUM", servings: 4,
      category: "Dinner", isVegetarian: false,
      instructions: "1. Cook spaghetti.\n2. Saute carrot, celery, onion, garlic.\n3. Add minced beef and brown.\n4. Add tomatoes and simmer 35 min.",
      authorIdx: 2,
      ingredients: [
        { name: "Spaghetti Pasta", quantity: 350, unit: "g" },
        { name: "Minced Beef", quantity: 400, unit: "g" },
        { name: "Canned Tomatoes", quantity: 400, unit: "g" },
        { name: "Onion", quantity: 1, unit: "pcs" },
        { name: "Garlic Cloves", quantity: 3, unit: "pcs" }
      ],
      nutrition: { calories: 590, protein: 32, carbohydrates: 72, fat: 18, fiber: 4, sugar: 7 }
    },
    {
      title: "Chicken Tikka Masala",
      description: "Marinated grilled chicken in a creamy spiced tomato curry sauce.",
      prepTime: 20, cookTime: 25, difficulty: "HARD", servings: 3,
      category: "Dinner", isVegetarian: false,
      instructions: "1. Marinate chicken in yogurt and spices.\n2. Grill until charred.\n3. Prepare sauce with onion, ginger, garlic, tomatoes, cream.\n4. Simmer chicken in sauce 10 min.",
      authorIdx: 1,
      ingredients: [
        { name: "Chicken Thighs", quantity: 500, unit: "g" },
        { name: "Plain Yogurt", quantity: 120, unit: "ml" },
        { name: "Heavy Cream", quantity: 100, unit: "ml" },
        { name: "Tomato Puree", quantity: 200, unit: "g" },
        { name: "Garam Masala", quantity: 1, unit: "tbsp" }
      ],
      nutrition: { calories: 490, protein: 34, carbohydrates: 14, fat: 33, fiber: 2, sugar: 6 }
    },
    {
      title: "Beef Stir Fry",
      description: "Tender beef with broccoli and bell peppers in a savory soy-sesame sauce.",
      prepTime: 15, cookTime: 10, difficulty: "MEDIUM", servings: 2,
      category: "Dinner", isVegetarian: false,
      instructions: "1. Slice beef and toss with soy sauce.\n2. Stir fry beef then set aside.\n3. Add broccoli and pepper; stir-fry.\n4. Return beef, add sauce, toss, and serve.",
      authorIdx: 0,
      ingredients: [
        { name: "Beef Flank Steak", quantity: 300, unit: "g" },
        { name: "Broccoli Florets", quantity: 200, unit: "g" },
        { name: "Bell Pepper", quantity: 1, unit: "pcs" },
        { name: "Soy Sauce", quantity: 3, unit: "tbsp" },
        { name: "Sesame Oil", quantity: 1, unit: "tbsp" }
      ],
      nutrition: { calories: 380, protein: 32, carbohydrates: 15, fat: 21, fiber: 4, sugar: 5 }
    },
    {
      title: "Vegetarian Chili",
      description: "Hearty stew with black beans, kidney beans, sweet potato, and spiced tomato base.",
      prepTime: 15, cookTime: 30, difficulty: "EASY", servings: 4,
      category: "Dinner", isVegetarian: true,
      instructions: "1. Cook onion, bell pepper, sweet potato.\n2. Add chili powder and cumin.\n3. Add beans and tomatoes.\n4. Simmer 25 min.",
      authorIdx: 1,
      ingredients: [
        { name: "Canned Black Beans", quantity: 400, unit: "g" },
        { name: "Canned Kidney Beans", quantity: 400, unit: "g" },
        { name: "Sweet Potato", quantity: 1, unit: "pcs" },
        { name: "Crushed Tomatoes", quantity: 400, unit: "g" },
        { name: "Chili Powder", quantity: 2, unit: "tbsp" }
      ],
      nutrition: { calories: 290, protein: 13, carbohydrates: 54, fat: 2, fiber: 14, sugar: 8 }
    },
    {
      title: "Chocolate Chip Cookies",
      description: "Chewy golden cookies loaded with dark chocolate chips.",
      prepTime: 15, cookTime: 10, difficulty: "EASY", servings: 12,
      category: "Dessert", isVegetarian: true,
      instructions: "1. Cream butter and sugars.\n2. Beat in egg and vanilla.\n3. Stir in flour, baking soda, salt.\n4. Fold in chips; bake 175°C for 10 min.",
      authorIdx: 2,
      ingredients: [
        { name: "Unsalted Butter", quantity: 110, unit: "g" },
        { name: "All-Purpose Flour", quantity: 250, unit: "g" },
        { name: "Chocolate Chips", quantity: 200, unit: "g" },
        { name: "Brown Sugar", quantity: 100, unit: "g" },
        { name: "Eggs", quantity: 1, unit: "pcs" }
      ],
      nutrition: { calories: 190, protein: 2, carbohydrates: 25, fat: 9, fiber: 1, sugar: 15 }
    },
    {
      title: "Apple Crisp",
      description: "Baked cinnamon apples with a crunchy brown sugar oatmeal streusel.",
      prepTime: 15, cookTime: 35, difficulty: "EASY", servings: 6,
      category: "Dessert", isVegetarian: true,
      instructions: "1. Slice apples, toss with sugar and cinnamon.\n2. Mix oats, flour, sugar, butter into crumbs.\n3. Sprinkle over apples; bake 180°C for 35 min.",
      authorIdx: 1,
      ingredients: [
        { name: "Apples", quantity: 4, unit: "pcs" },
        { name: "Rolled Oats", quantity: 80, unit: "g" },
        { name: "Brown Sugar", quantity: 100, unit: "g" },
        { name: "Butter", quantity: 60, unit: "g" },
        { name: "Cinnamon", quantity: 1, unit: "tsp" }
      ],
      nutrition: { calories: 260, protein: 2, carbohydrates: 46, fat: 8, fiber: 4, sugar: 29 }
    },
    {
      title: "Vanilla Chia Pudding",
      description: "Simple healthy cold dessert with chia seeds and vanilla almond milk.",
      prepTime: 5, cookTime: 0, difficulty: "EASY", servings: 2,
      category: "Dessert", isVegetarian: true,
      instructions: "1. Whisk chia, almond milk, maple syrup, vanilla.\n2. Let sit 5 min, stir again.\n3. Refrigerate 4+ hours.\n4. Top with strawberries.",
      authorIdx: 0,
      ingredients: [
        { name: "Chia Seeds", quantity: 40, unit: "g" },
        { name: "Almond Milk", quantity: 240, unit: "ml" },
        { name: "Maple Syrup", quantity: 2, unit: "tbsp" },
        { name: "Vanilla Extract", quantity: 1, unit: "tsp" }
      ],
      nutrition: { calories: 150, protein: 4, carbohydrates: 18, fat: 7, fiber: 7, sugar: 10 }
    },
    {
      title: "Fudgy Brownies",
      description: "Rich dense chocolaty brownies with a shiny crinkle top.",
      prepTime: 15, cookTime: 22, difficulty: "MEDIUM", servings: 9,
      category: "Dessert", isVegetarian: true,
      instructions: "1. Melt butter and chocolate.\n2. Whisk in sugar, then eggs.\n3. Fold in cocoa, flour, salt.\n4. Bake 180°C for 22 min.",
      authorIdx: 2,
      ingredients: [
        { name: "Dark Chocolate", quantity: 150, unit: "g" },
        { name: "Butter", quantity: 100, unit: "g" },
        { name: "Caster Sugar", quantity: 180, unit: "g" },
        { name: "Eggs", quantity: 2, unit: "pcs" },
        { name: "All-Purpose Flour", quantity: 60, unit: "g" }
      ],
      nutrition: { calories: 280, protein: 4, carbohydrates: 34, fat: 15, fiber: 2, sugar: 25 }
    },
    {
      title: "Lemon Drizzle Cake",
      description: "Moist British sponge cake with a zesty lemon syrup glaze.",
      prepTime: 20, cookTime: 40, difficulty: "MEDIUM", servings: 8,
      category: "Dessert", isVegetarian: true,
      instructions: "1. Cream butter, sugar; beat in eggs and zest.\n2. Fold in flour.\n3. Bake 180°C for 40 min.\n4. Drizzle with lemon-sugar syrup.",
      authorIdx: 1,
      ingredients: [
        { name: "Self-Raising Flour", quantity: 225, unit: "g" },
        { name: "Butter", quantity: 225, unit: "g" },
        { name: "Sugar", quantity: 225, unit: "g" },
        { name: "Eggs", quantity: 4, unit: "pcs" },
        { name: "Lemon", quantity: 2, unit: "pcs" }
      ],
      nutrition: { calories: 390, protein: 5, carbohydrates: 48, fat: 21, fiber: 1, sugar: 32 }
    },
    {
      title: "Hummus and Pita",
      description: "Smooth garlic hummus with warm toasted pita bread.",
      prepTime: 10, cookTime: 2, difficulty: "EASY", servings: 2,
      category: "Snack", isVegetarian: true,
      instructions: "1. Blend chickpeas, tahini, lemon, garlic, cumin with olive oil.\n2. Season and dust with paprika.\n3. Warm pita; cut into wedges.",
      authorIdx: 0,
      ingredients: [
        { name: "Canned Chickpeas", quantity: 240, unit: "g" },
        { name: "Tahini", quantity: 2, unit: "tbsp" },
        { name: "Pita Bread", quantity: 2, unit: "pcs" },
        { name: "Olive Oil", quantity: 2, unit: "tbsp" },
        { name: "Garlic Clove", quantity: 1, unit: "pcs" }
      ],
      nutrition: { calories: 330, protein: 10, carbohydrates: 42, fat: 14, fiber: 7, sugar: 2 }
    },
    {
      title: "Roasted Chickpeas",
      description: "Crunchy oven-roasted chickpeas with smoky spice blend.",
      prepTime: 5, cookTime: 25, difficulty: "EASY", servings: 3,
      category: "Snack", isVegetarian: true,
      instructions: "1. Dry chickpeas thoroughly.\n2. Toss with oil, paprika, cumin, salt.\n3. Bake 200°C for 25 min, shaking halfway.",
      authorIdx: 1,
      ingredients: [
        { name: "Canned Chickpeas", quantity: 400, unit: "g" },
        { name: "Olive Oil", quantity: 1, unit: "tbsp" },
        { name: "Smoked Paprika", quantity: 1, unit: "tsp" },
        { name: "Salt", quantity: 0.5, unit: "tsp" }
      ],
      nutrition: { calories: 140, protein: 5, carbohydrates: 20, fat: 5, fiber: 5, sugar: 1 }
    },
    {
      title: "Guacamole and Chips",
      description: "Fresh homemade guacamole with lime and cilantro, served with tortilla chips.",
      prepTime: 10, cookTime: 0, difficulty: "EASY", servings: 4,
      category: "Snack", isVegetarian: true,
      instructions: "1. Mash avocados.\n2. Stir in red onion, tomatoes, cilantro, lime.\n3. Season with salt.\n4. Serve with chips.",
      authorIdx: 0,
      ingredients: [
        { name: "Avocados", quantity: 3, unit: "pcs" },
        { name: "Lime Juice", quantity: 2, unit: "tbsp" },
        { name: "Red Onion", quantity: 0.25, unit: "pcs" },
        { name: "Fresh Cilantro", quantity: 0.25, unit: "cup" },
        { name: "Tortilla Chips", quantity: 150, unit: "g" }
      ],
      nutrition: { calories: 290, protein: 4, carbohydrates: 28, fat: 20, fiber: 8, sugar: 2 }
    },
    {
      title: "Peanut Butter Energy Balls",
      description: "No-bake energy bites with oats, peanut butter, honey, and chocolate chips.",
      prepTime: 10, cookTime: 0, difficulty: "EASY", servings: 6,
      category: "Snack", isVegetarian: true,
      instructions: "1. Mix oats, peanut butter, honey, chips, chia.\n2. Roll into 1-inch balls.\n3. Refrigerate 30 min.",
      authorIdx: 2,
      ingredients: [
        { name: "Rolled Oats", quantity: 90, unit: "g" },
        { name: "Creamy Peanut Butter", quantity: 120, unit: "g" },
        { name: "Honey", quantity: 80, unit: "ml" },
        { name: "Chocolate Chips", quantity: 50, unit: "g" }
      ],
      nutrition: { calories: 210, protein: 6, carbohydrates: 24, fat: 11, fiber: 3, sugar: 14 }
    },
    {
      title: "Baked Kale Chips",
      description: "Crispy kale leaves baked with olive oil and sea salt.",
      prepTime: 10, cookTime: 12, difficulty: "EASY", servings: 2,
      category: "Snack", isVegetarian: true,
      instructions: "1. Remove kale stems; tear into pieces.\n2. Toss with oil and salt.\n3. Bake 175°C for 12-15 min until crisp.",
      authorIdx: 0,
      ingredients: [
        { name: "Curly Kale", quantity: 150, unit: "g" },
        { name: "Olive Oil", quantity: 1, unit: "tbsp" },
        { name: "Sea Salt", quantity: 0.5, unit: "tsp" }
      ],
      nutrition: { calories: 90, protein: 3, carbohydrates: 8, fat: 6, fiber: 2, sugar: 1 }
    },
    {
      title: "Oatmeal Raisin Cookies",
      description: "Soft cinnamon oatmeal cookies packed with sweet raisins.",
      prepTime: 15, cookTime: 12, difficulty: "EASY", servings: 12,
      category: "Dessert", isVegetarian: true,
      instructions: "1. Cream butter and sugars.\n2. Beat in egg and vanilla.\n3. Add flour, cinnamon, baking soda.\n4. Fold in oats and raisins; bake 180°C for 12 min.",
      authorIdx: 2,
      ingredients: [
        { name: "Unsalted Butter", quantity: 110, unit: "g" },
        { name: "All-Purpose Flour", quantity: 120, unit: "g" },
        { name: "Rolled Oats", quantity: 150, unit: "g" },
        { name: "Raisins", quantity: 100, unit: "g" },
        { name: "Egg", quantity: 1, unit: "pcs" }
      ],
      nutrition: { calories: 170, protein: 3, carbohydrates: 26, fat: 7, fiber: 2, sugar: 12 }
    },
    {
      title: "Shakshuka",
      description: "Eggs poached in spiced tomato, bell pepper, and onion sauce.",
      prepTime: 10, cookTime: 20, difficulty: "MEDIUM", servings: 2,
      category: "Breakfast", isVegetarian: true,
      instructions: "1. Saute onion, bell pepper, garlic.\n2. Add paprika, cumin, chili, tomatoes; simmer.\n3. Make wells; crack in eggs.\n4. Cover; cook on low 5-8 min.",
      authorIdx: 1,
      ingredients: [
        { name: "Eggs", quantity: 4, unit: "pcs" },
        { name: "Canned Tomatoes", quantity: 400, unit: "g" },
        { name: "Onion", quantity: 1, unit: "pcs" },
        { name: "Bell Pepper", quantity: 1, unit: "pcs" },
        { name: "Cumin", quantity: 1, unit: "tsp" }
      ],
      nutrition: { calories: 250, protein: 15, carbohydrates: 18, fat: 14, fiber: 4, sugar: 10 }
    },
    {
      title: "Pesto Pasta",
      description: "Warm penne tossed with fresh basil pesto, pine nuts, and parmesan.",
      prepTime: 10, cookTime: 10, difficulty: "EASY", servings: 2,
      category: "Dinner", isVegetarian: true,
      instructions: "1. Cook penne.\n2. Blend basil, garlic, pine nuts, parmesan, olive oil.\n3. Drain pasta; toss with pesto.",
      authorIdx: 0,
      ingredients: [
        { name: "Penne Pasta", quantity: 200, unit: "g" },
        { name: "Fresh Basil", quantity: 50, unit: "g" },
        { name: "Pine Nuts", quantity: 30, unit: "g" },
        { name: "Parmesan Cheese", quantity: 40, unit: "g" },
        { name: "Olive Oil", quantity: 4, unit: "tbsp" }
      ],
      nutrition: { calories: 510, protein: 12, carbohydrates: 64, fat: 24, fiber: 3, sugar: 2 }
    },
    {
      title: "Caprese Salad",
      description: "Classic Italian salad with fresh mozzarella, tomatoes, and basil.",
      prepTime: 5, cookTime: 0, difficulty: "EASY", servings: 2,
      category: "Salad", isVegetarian: true,
      instructions: "1. Slice tomatoes and mozzarella.\n2. Alternate on a platter with basil.\n3. Drizzle with olive oil and balsamic glaze.",
      authorIdx: 1,
      ingredients: [
        { name: "Ripe Tomatoes", quantity: 2, unit: "pcs" },
        { name: "Fresh Mozzarella", quantity: 150, unit: "g" },
        { name: "Fresh Basil Leaves", quantity: 1, unit: "handful" },
        { name: "Extra Virgin Olive Oil", quantity: 1.5, unit: "tbsp" }
      ],
      nutrition: { calories: 230, protein: 14, carbohydrates: 6, fat: 17, fiber: 2, sugar: 3 }
    },
    {
      title: "Beef Tacos",
      description: "Mexican ground beef in crispy taco shells with lettuce and cheese.",
      prepTime: 10, cookTime: 15, difficulty: "MEDIUM", servings: 3,
      category: "Dinner", isVegetarian: false,
      instructions: "1. Brown beef; drain fat.\n2. Add taco seasoning and water; simmer.\n3. Warm taco shells.\n4. Fill with beef, lettuce, cheese, salsa.",
      authorIdx: 2,
      ingredients: [
        { name: "Ground Beef", quantity: 400, unit: "g" },
        { name: "Taco Shells", quantity: 6, unit: "pcs" },
        { name: "Taco Seasoning", quantity: 1, unit: "packet" },
        { name: "Shredded Cheddar", quantity: 100, unit: "g" },
        { name: "Shredded Lettuce", quantity: 50, unit: "g" }
      ],
      nutrition: { calories: 410, protein: 26, carbohydrates: 24, fat: 22, fiber: 3, sugar: 2 }
    }
  ];

  for (const recipe of recipesData) {
    const author = users[recipe.authorIdx];
    await prisma.recipe.create({
      data: {
        title: recipe.title,
        description: recipe.description,
        prepTime: recipe.prepTime,
        cookTime: recipe.cookTime,
        difficulty: recipe.difficulty as any,
        servings: recipe.servings,
        category: recipe.category,
        instructions: recipe.instructions,
        isVegetarian: recipe.isVegetarian,
        authorId: author.id,
        ingredients: { create: recipe.ingredients },
        nutrition: { create: recipe.nutrition },
      },
    });
  }

  console.log("✅ Database seeded: 3 users, 30 recipes.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
