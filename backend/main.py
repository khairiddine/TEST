
from fastapi import FastAPI
from pydantic import BaseModel
from transformers import pipeline
import json
import re
from fastapi.middleware.cors import CORSMiddleware
app = FastAPI()

class UserInput(BaseModel):
    content: str

class ChartResponse(BaseModel):
    chartType: str
    xLabel: str
    yLabel: str
    aggregation: str

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://192.168.162.201:3000"],  
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],  
    allow_headers=["*"],
)

@app.post("/generate_chart", response_model=ChartResponse)
def generate_chart(user_input: UserInput):
    
    generator = pipeline("text-generation", model="distilgpt2", max_new_tokens=100, temperature=0.1)
    
   
    prompt = f"""User wants: {user_input.content}

Chart config JSON:
{{
"chartType": """
    
    # Generate response
    response = generator(prompt, do_sample=True, pad_token_id=generator.tokenizer.eos_token_id)
    generated = response[0]['generated_text'][len(prompt):].strip()
    
    try:
        # Try to extract JSON
        json_text = '{"chartType": ' + generated
        # Find first complete JSON object
        brace_count = 0
        json_end = 0
        for i, char in enumerate(json_text):
            if char == '{': brace_count += 1
            elif char == '}': brace_count -= 1
            if brace_count == 0 and char == '}':
                json_end = i + 1
                break
        
        if json_end > 0:
            clean_json = json_text[:json_end]
            data = json.loads(clean_json)
            return ChartResponse(**data)
    except:
        pass
    
   
    content = user_input.content.lower()
    
   
    chart_type = "bar"  # default
    if any(word in content for word in ["line chart", "line graph", "line plot"]):
        chart_type = "line"
    elif any(word in content for word in ["pie chart", "pie graph", "donut chart", "doughnut chart"]):
        chart_type = "pie"
    elif any(word in content for word in ["scatter plot", "scatter chart", "scatterplot"]):
        chart_type = "scatter"
    elif any(word in content for word in ["bar chart", "bar graph", "column chart", "stacked bar"]):
        chart_type = "bar"
    elif "histogram" in content:
        chart_type = "histogram"
    elif any(word in content for word in ["area chart", "area graph"]):
        chart_type = "area"
    
    
    if ("over time" in content or "for each day" in content or "over months" in content) and chart_type == "bar":
       
        if not any(word in content for word in ["bar chart", "bar graph", "stacked bar", "column chart"]):
            chart_type = "line"  
    
    aggregation = "count"
    if "sum" in content or "total" in content: aggregation = "sum"
    elif "average" in content or "mean" in content: aggregation = "average"
    
   
    x_label = "X-axis"
    y_label = "Y-axis"
    
   
    x_match = re.search(r'x[\s-]?axis\s+as\s+(\w+)', content)
    if x_match:
        x_label = x_match.group(1).capitalize()
    
    y_match = re.search(r'y[\s-]?axis\s+as\s+(\w+)', content)
    if y_match:
        y_label = y_match.group(1).capitalize()
    
    
    x_on_match = re.search(r'(\w+)\s+on\s+the\s+x[\s-]?axis', content)
    if x_on_match:
        x_label = x_on_match.group(1).capitalize()
    
    y_on_match = re.search(r'(\w+)\s+on\s+the\s+y[\s-]?axis', content)
    if y_on_match:
        y_label = y_on_match.group(1).capitalize()
    
    
    over_match = re.search(r'(\w+)\s+over\s+(\w+)', content)
    if over_match:
        y_label = over_match.group(1).capitalize()
        x_label = over_match.group(2).capitalize()
    
   
    split_by_over_match = re.search(r'(\w+)\s+split\s+by\s+(\w+)\s+over\s+(\w+)', content)
    if split_by_over_match:
        y_label = split_by_over_match.group(1).capitalize()  
        x_label = split_by_over_match.group(3).capitalize()  
        
    
    
    for_each_match = re.search(r'(\w+)\s+for\s+each\s+(\w+)', content)
    if for_each_match:
        y_label = for_each_match.group(1).capitalize()
        x_label = for_each_match.group(2).capitalize()
    
    
    if chart_type == "histogram":
        of_match = re.search(r'histogram\s+of\s+(?:customer\s+)?(\w+)', content)
        if of_match:
            x_label = of_match.group(1).capitalize()
            y_label = "Count"  
    
    
    showing_match = re.search(r'showing\s+(?:website\s+)?(\w+)', content)
    if showing_match and y_label == "Y-axis":  
        y_label = showing_match.group(1).capitalize()
    
    
    if "market share" in content or "percentages" in content:
        x_label = "Categories"
        y_label = "Percentage"
    
    
    if any(word in content for word in ["days", "weeks", "months", "years", "day", "week", "month", "year", "time", "date"]):
        if "days" in content or "day" in content:
            x_label = "Days" if "days" in content else "Day"
        elif "weeks" in content or "week" in content:
            x_label = "Weeks" if "weeks" in content else "Week"  
        elif "months" in content or "month" in content:
            x_label = "Months" if "months" in content else "Month"
        elif "years" in content or "year" in content:
            x_label = "Years" if "years" in content else "Year"
        elif "time" in content:
            x_label = "Time"
    
    
    by_match = re.search(r'(\w+)\s+by\s+(\w+)', content)
    if by_match and not split_by_over_match:  
        y_label = by_match.group(1).capitalize()
        x_label = by_match.group(2).capitalize()
    
    return ChartResponse(
        chartType=chart_type,
        xLabel=x_label,
        yLabel=y_label, 
        aggregation=aggregation
    )