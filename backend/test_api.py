import requests
import json

# Test cases with expected results
test_cases = [
    {
        "input": "i want to create a bar chart with x axis as salary and y axis as charges",
        "expected": {
            "chartType": "bar",
            "xLabel": "Salary", 
            "yLabel": "Charges",
            "aggregation": "count"
        }
    },
    {
        "input": "show me a line chart of temperature over time",
        "expected": {
            "chartType": "line",
            "xLabel": "Time",
            "yLabel": "Temperature", 
            "aggregation": "count"
        }
    },
    {
        "input": "i want a scatter plot with age on the x axis and income on the y axis",
        "expected": {
            "chartType": "scatter",
            "xLabel": "Age",
            "yLabel": "Income",
            "aggregation": "count"
        }
    },
    {
        "input": "make a stacked bar chart of expenses split by department over months",
        "expected": {
            "chartType": "bar",
            "xLabel": "Months",
            "yLabel": "Expenses",
            "aggregation": "count"
        }
    },
    {
        "input": "create a donut chart of market share percentages", 
        "expected": {
            "chartType": "pie",
            "xLabel": "Categories",
            "yLabel": "Percentage",
            "aggregation": "count"
        }
    },
    {
        "input": "plot a histogram of customer ages",
        "expected": {
            "chartType": "histogram",
            "xLabel": "Ages", 
            "yLabel": "Count",
            "aggregation": "count"
        }
    },
    {
        "input": "i want a line graph showing website traffic for each day of the week",
        "expected": {
            "chartType": "line",
            "xLabel": "Day",
            "yLabel": "Traffic",
            "aggregation": "count"
        }
    }
]

def test_api():
    base_url = "http://127.0.0.1:8000"
    
    print("🧪 TESTING CHART GENERATION API")
    print("=" * 50)
    
    
    try:
        response = requests.get(f"{base_url}/")
        print("✅ Server is running!")
        print(f"📡 Response: {response.json()}")
        print()
    except requests.exceptions.ConnectionError:
        print("❌ Server is not running!")
        print("💡 Start server with: uvicorn main:app --reload")
        return
    
    # Test each case
    passed = 0
    total = len(test_cases)
    
    for i, test_case in enumerate(test_cases, 1):
        print(f"Test {i}/{total}: {test_case['input'][:50]}...")
        
        try:
            
            response = requests.post(
                f"{base_url}/generate_chart",
                json={"content": test_case["input"]},
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 200:
                result = response.json()
                expected = test_case["expected"]
                
                
                match = True
                for key, expected_value in expected.items():
                    if result.get(key) != expected_value:
                        match = False
                        print(f"  ❌ {key}: got '{result.get(key)}', expected '{expected_value}'")
                
                if match:
                    print("  ✅ PASSED")
                    passed += 1
                else:
                    print(f"FAILED")
                    print(f"     Got: {result}")
                    print(f"     Expected: {expected}")
                    
            else:
                print(f" HTTP Error {response.status_code}")
                print(f"{response.text}")
                
        except Exception as e:
            print(f" Exception: {e}")
        
        print()
    
    # Summary
    print("=" * 50)
    print(f" RESULTS: {passed}/{total} tests passed")
    
    if passed == total:
        print("ALL TESTS PASSED! Your model is working perfectly!")
    else:
        print(f" {total - passed} tests failed. Check the patterns above.")
    
    return passed == total

if __name__ == "__main__":
    test_api()