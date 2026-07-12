const { app } = require('@azure/functions');

const ACTIVITY_MULTIPLIERS = {
  SEDENTARY:          1.2,
  LIGHTLY_ACTIVE:     1.375,
  MODERATELY_ACTIVE:  1.55,
  VERY_ACTIVE:        1.725,
  EXTRA_ACTIVE:       1.9,
};

app.http('calculate-targets', {
  methods: ['POST', 'OPTIONS'],
  authLevel: 'anonymous',
  handler: async (request, context) => {
    // Handle CORS preflight request
    if (request.method === 'OPTIONS') {
      return {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Headers": "Content-Type, Authorization",
          "Access-Control-Allow-Methods": "POST, OPTIONS",
        }
      };
    }

    try {
      const data = await request.json();
      const { age, gender, height, weight, activityLevel, goal } = data;

      if (!age || !gender || !height || !weight || !activityLevel || !goal) {
        return { 
          status: 400, 
          headers: {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Headers": "Content-Type, Authorization",
            "Access-Control-Allow-Methods": "POST, OPTIONS",
          },
          jsonBody: { error: "Missing required fields" } 
        };
      }

      // Mifflin-St Jeor BMR
      const base = 10 * weight + 6.25 * height - 5 * age;
      const bmr = Math.round(
        gender === "MALE"   ? base + 5   :
        gender === "FEMALE" ? base - 161 :
        (base + 5 + base - 161) / 2
      );

      const tdee = Math.round(bmr * (ACTIVITY_MULTIPLIERS[activityLevel] ?? 1.55));
      const goalCalories =
        goal === "LOSE"   ? tdee - 500 :
        goal === "GAIN"   ? tdee + 300 :
        tdee;

      const targetProtein = Math.round(weight * 1.6);
      const targetFat     = Math.round((goalCalories * 0.30) / 9);
      const targetCarbs   = Math.round((goalCalories - targetProtein * 4 - targetFat * 9) / 4);
      const targetFiber   = gender === "FEMALE" ? 25 : 38;

      return {
        status: 200,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Headers": "Content-Type, Authorization",
          "Access-Control-Allow-Methods": "POST, OPTIONS",
        },
        jsonBody: { bmr, tdee, goalCalories, targetProtein, targetCarbs, targetFat, targetFiber }
      };
    } catch (err) {
      return { 
        status: 500, 
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Headers": "Content-Type, Authorization",
          "Access-Control-Allow-Methods": "POST, OPTIONS",
        },
        jsonBody: { error: err.message } 
      };
    }
  }
});
