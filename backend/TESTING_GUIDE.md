# Manual Testing Guide for Chart Generation API

## Prerequisites
1. Make sure your FastAPI server is running:
   ```bash
   uvicorn main:app --reload
   ```

2. Server should be available at: http://127.0.0.1:8000

## Test Methods

### Method 1: Using the Test Script
```bash
python test_api.py
```

### Method 2: Using Postman
1. **Set method to POST**
2. **URL**: `http://127.0.0.1:8000/generate_chart`
3. **Headers**: `Content-Type: application/json`
4. **Body** (select raw JSON):

#### Test Case 1: Basic Bar Chart
```json
{
    "content": "i want to create a bar chart with x axis as salary and y axis as charges"
}
```
**Expected Response:**
```json
{
    "chartType": "bar",
    "xLabel": "Salary",
    "yLabel": "Charges", 
    "aggregation": "count"
}
```

#### Test Case 2: Time Series Line Chart
```json
{
    "content": "show me a line chart of temperature over time"
}
```
**Expected Response:**
```json
{
    "chartType": "line",
    "xLabel": "Time",
    "yLabel": "Temperature",
    "aggregation": "count"
}
```

#### Test Case 3: Scatter Plot with Explicit Axes
```json
{
    "content": "i want a scatter plot with age on the x axis and income on the y axis"
}
```
**Expected Response:**
```json
{
    "chartType": "scatter", 
    "xLabel": "Age",
    "yLabel": "Income",
    "aggregation": "count"
}
```

#### Test Case 4: Complex Stacked Bar Chart
```json
{
    "content": "make a stacked bar chart of expenses split by department over months"
}
```
**Expected Response:**
```json
{
    "chartType": "bar",
    "xLabel": "Months", 
    "yLabel": "Expenses",
    "aggregation": "count"
}
```

### Method 3: Using Browser (GET requests)
Open these URLs in your browser:

1. `http://127.0.0.1:8000/generate_chart?content=show me a line chart of temperature over time`

2. `http://127.0.0.1:8000/generate_chart?content=i want a scatter plot with age on the x axis and income on the y axis`

### Method 4: Using curl (Command Line)
```bash
curl -X POST "http://127.0.0.1:8000/generate_chart" \
     -H "Content-Type: application/json" \
     -d '{"content": "show me a line chart of temperature over time"}'
```

## What to Look For

### ✅ Signs Your Model is Working:
- Server starts without errors
- Returns 200 status codes
- Correctly identifies chart types (bar, line, pie, scatter, histogram)
- Properly extracts x and y labels from natural language
- Handles complex patterns like "X over Y" and "X by Y"

### ❌ Signs of Problems:
- 422 Unprocessable Entity → Check request format
- 500 Internal Server Error → Check server logs
- Incorrect chart type detection
- Labels showing as "X-axis" or "Y-axis" instead of actual values
- Transformers/Hugging Face warnings (we removed these)

## Advanced Test Cases

Try these edge cases to really test your model:

```json
{"content": "create a pie chart showing revenue by region"}
{"content": "plot customer satisfaction scores over quarters"}
{"content": "make a histogram of employee salaries"}
{"content": "show website visitors for each month of the year"}
{"content": "create a donut chart of market share percentages"}
```

## Performance Indicators

**Good Performance:**
- Response time < 1 second (no AI model delays)
- Correct pattern matching in 95%+ of cases
- No memory issues or crashes

**Issues to Watch:**
- Slow responses (suggests AI model still loading)
- Inconsistent results
- Default values (X-axis, Y-axis) appearing too often