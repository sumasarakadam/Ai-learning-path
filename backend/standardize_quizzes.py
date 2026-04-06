import json
import os

directory = r'c:\Users\Suma\Downloads\Ai Learning path\backend\quiz_ques'

for filename in os.listdir(directory):
    if filename.endswith('.json'):
        filepath = os.path.join(directory, filename)
        with open(filepath, 'r', encoding='utf-8') as f:
            data = json.load(f)
        
        modified = False
        if 'phases' in data:
            for phase in data['phases']:
                for q in data['phases'][phase]:
                    if isinstance(q.get('options'), list):
                        options_list = q['options']
                        # Create A, B, C, D mapping
                        mapping = ['A', 'B', 'C', 'D']
                        new_options = {}
                        correct_val = q.get('correctAnswer')
                        new_correct = correct_val
                        
                        for i, val in enumerate(options_list):
                            if i < len(mapping):
                                label = mapping[i]
                                new_options[label] = val
                                if str(val) == str(correct_val):
                                    new_correct = label
                        
                        q['options'] = new_options
                        q['correctAnswer'] = new_correct
                        modified = True
        
        if modified:
            with open(filepath, 'w', encoding='utf-8') as f:
                json.dump(data, f, indent=2)
            print(f"Standardized {filename}")
        else:
            print(f"No changes needed for {filename}")
