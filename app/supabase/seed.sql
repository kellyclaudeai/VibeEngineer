-- ============================================================================
-- VibeEngineer Seed Data
-- Created: 2026-02-28
-- Description: Sample lesson data for testing
-- ============================================================================

-- Note: Tracks and modules are already created in the migration
-- This file adds sample lessons for testing

-- ============================================================================
-- FULL-STACK TRACK LESSONS
-- ============================================================================

-- Get module IDs (we'll need these for lesson insertion)
DO $$
DECLARE
  foundations_id UUID;
  web_engineering_id UUID;
  backend_systems_id UUID;
  swift_foundations_id UUID;
  swiftui_modern_id UUID;
BEGIN
  -- Get Full-Stack module IDs
  SELECT id INTO foundations_id FROM public.modules WHERE track_id = 'full-stack' AND slug = 'foundations';
  SELECT id INTO web_engineering_id FROM public.modules WHERE track_id = 'full-stack' AND slug = 'web-engineering';
  SELECT id INTO backend_systems_id FROM public.modules WHERE track_id = 'full-stack' AND slug = 'backend-systems';
  
  -- Get iOS module IDs
  SELECT id INTO swift_foundations_id FROM public.modules WHERE track_id = 'ios' AND slug = 'swift-foundations';
  SELECT id INTO swiftui_modern_id FROM public.modules WHERE track_id = 'ios' AND slug = 'swiftui-modern-ios';
  
  -- ============================================================================
  -- Foundations Module (Full-Stack) - Sample Lessons
  -- ============================================================================
  
  INSERT INTO public.lessons (
    module_id, track_id, slug, title, description, sequence,
    estimated_duration_minutes, difficulty, learning_objectives,
    content_markdown, code_template, exercises, tags,
    is_free, is_published
  ) VALUES
  (
    foundations_id,
    'full-stack',
    'intro-to-data-structures',
    'Introduction to Data Structures',
    'Learn the fundamental data structures every engineer needs to know: arrays, linked lists, stacks, and queues.',
    1,
    25,
    'beginner',
    ARRAY['Understand what data structures are and why they matter', 'Implement basic array operations', 'Build a simple stack from scratch'],
    E'# Introduction to Data Structures\n\nData structures are the foundation of computer science. They determine how we organize and store data in our programs.\n\n## Why Data Structures Matter\n\nChoosing the right data structure can make the difference between a slow, inefficient program and a fast, scalable one.\n\n## Arrays: The Building Block\n\nArrays are the simplest data structure - a contiguous block of memory storing elements of the same type.\n\n```javascript\nconst numbers = [1, 2, 3, 4, 5];\nconsole.log(numbers[0]); // Access first element: 1\n```\n\n## Your First Challenge\n\nLet''s implement a simple function to find the maximum value in an array.',
    '{"language": "javascript", "files": [{"name": "index.js", "content": "// TODO: Implement a function to find the max value in an array\nfunction findMax(arr) {\n  // Your code here\n}\n\n// Test your function\nconst numbers = [3, 7, 2, 9, 1];\nconsole.log(findMax(numbers)); // Should output: 9"}]}',
    '[{"id": "1", "type": "coding", "title": "Find Maximum Value", "problemStatement": "Implement a function that finds the maximum value in an array of numbers.", "starterCode": "function findMax(arr) {\n  // Your code here\n}", "testCases": [{"input": "[1, 2, 3]", "expected": "3"}, {"input": "[10, 5, 8]", "expected": "10"}, {"input": "[-1, -5, -2]", "expected": "-1"}]}]',
    ARRAY['data-structures', 'arrays', 'algorithms'],
    true, -- Free lesson
    true
  ),
  (
    foundations_id,
    'full-stack',
    'time-complexity-big-o',
    'Time Complexity and Big O Notation',
    'Master the language of algorithm analysis: Big O notation. Learn to measure and optimize code performance.',
    2,
    30,
    'intermediate',
    ARRAY['Understand Big O notation', 'Analyze time complexity of algorithms', 'Recognize O(1), O(n), O(n²) patterns'],
    E'# Time Complexity and Big O Notation\n\n## What is Big O?\n\nBig O notation describes how an algorithm''s runtime grows as the input size increases.\n\n## Common Time Complexities\n\n- **O(1)** - Constant time\n- **O(log n)** - Logarithmic time\n- **O(n)** - Linear time\n- **O(n²)** - Quadratic time\n\n## Example: Finding Duplicates\n\n```javascript\n// O(n²) - Nested loops\nfunction hasDuplicates(arr) {\n  for (let i = 0; i < arr.length; i++) {\n    for (let j = i + 1; j < arr.length; j++) {\n      if (arr[i] === arr[j]) return true;\n    }\n  }\n  return false;\n}\n```',
    '{"language": "javascript", "files": [{"name": "index.js", "content": "// Analyze the time complexity of this function\nfunction findPairs(arr, target) {\n  const pairs = [];\n  for (let i = 0; i < arr.length; i++) {\n    for (let j = i + 1; j < arr.length; j++) {\n      if (arr[i] + arr[j] === target) {\n        pairs.push([arr[i], arr[j]]);\n      }\n    }\n  }\n  return pairs;\n}\n\nconst nums = [1, 2, 3, 4, 5];\nconsole.log(findPairs(nums, 5));"}]}',
    '[{"id": "1", "type": "quiz", "question": "What is the time complexity of the findPairs function?", "options": ["O(1)", "O(n)", "O(n²)", "O(log n)"], "correctAnswers": ["O(n²)"], "explanation": "The function has nested loops, both iterating over the array, resulting in O(n²) time complexity."}]',
    ARRAY['algorithms', 'complexity', 'big-o'],
    false, -- Premium lesson
    true
  ),
  
  -- ============================================================================
  -- Web Engineering Module (Full-Stack) - Sample Lessons
  -- ============================================================================
  
  (
    web_engineering_id,
    'full-stack',
    'react-fundamentals',
    'React Fundamentals: Components and Props',
    'Build your first React components and learn how to pass data with props.',
    1,
    35,
    'beginner',
    ARRAY['Create functional components', 'Use JSX syntax', 'Pass and receive props'],
    E'# React Fundamentals\n\n## What is React?\n\nReact is a JavaScript library for building user interfaces using components.\n\n## Your First Component\n\n```jsx\nfunction Welcome(props) {\n  return <h1>Hello, {props.name}!</h1>;\n}\n```\n\n## Components are Reusable\n\nThink of components as LEGO blocks - you can combine them to build complex UIs.',
    '{"language": "javascript", "files": [{"name": "App.jsx", "content": "import React from ''react'';\n\n// TODO: Create a Greeting component that takes a name prop\nfunction Greeting(props) {\n  // Your code here\n}\n\nfunction App() {\n  return (\n    <div>\n      <Greeting name=\"Alice\" />\n      <Greeting name=\"Bob\" />\n    </div>\n  );\n}\n\nexport default App;"}]}',
    '[{"id": "1", "type": "coding", "title": "Build a Profile Card", "problemStatement": "Create a ProfileCard component that displays a user''s name, title, and bio.", "starterCode": "function ProfileCard({ name, title, bio }) {\n  // Your code here\n}", "testCases": []}]',
    ARRAY['react', 'javascript', 'components'],
    true, -- Free lesson
    true
  ),
  (
    web_engineering_id,
    'full-stack',
    'react-state-management',
    'React State Management with useState',
    'Learn to manage component state and handle user interactions with the useState hook.',
    2,
    40,
    'intermediate',
    ARRAY['Use the useState hook', 'Handle user events', 'Build interactive UIs'],
    E'# React State Management\n\n## What is State?\n\nState is data that changes over time. When state changes, React re-renders the component.\n\n## The useState Hook\n\n```jsx\nimport { useState } from ''react'';\n\nfunction Counter() {\n  const [count, setCount] = useState(0);\n  \n  return (\n    <div>\n      <p>Count: {count}</p>\n      <button onClick={() => setCount(count + 1)}>\n        Increment\n      </button>\n    </div>\n  );\n}\n```',
    '{"language": "javascript", "files": [{"name": "Counter.jsx", "content": "import { useState } from ''react'';\n\nfunction Counter() {\n  const [count, setCount] = useState(0);\n  \n  return (\n    <div>\n      <p>Count: {count}</p>\n      <button onClick={() => setCount(count + 1)}>+</button>\n      <button onClick={() => setCount(count - 1)}>-</button>\n      <button onClick={() => setCount(0)}>Reset</button>\n    </div>\n  );\n}\n\nexport default Counter;"}]}',
    '[{"id": "1", "type": "coding", "title": "Todo List", "problemStatement": "Build a simple todo list with add and remove functionality using useState.", "starterCode": "function TodoList() {\n  // Your code here\n}", "testCases": []}]',
    ARRAY['react', 'state', 'hooks'],
    false, -- Premium lesson
    true
  ),
  
  -- ============================================================================
  -- Backend Systems Module (Full-Stack) - Sample Lesson
  -- ============================================================================
  
  (
    backend_systems_id,
    'full-stack',
    'intro-to-databases',
    'Introduction to Databases: SQL Basics',
    'Learn the fundamentals of relational databases and write your first SQL queries.',
    1,
    45,
    'beginner',
    ARRAY['Understand relational databases', 'Write SELECT queries', 'Filter data with WHERE clauses'],
    E'# Introduction to Databases\n\n## What is a Database?\n\nA database is an organized collection of data that can be easily accessed, managed, and updated.\n\n## SQL: Structured Query Language\n\nSQL is the language we use to interact with relational databases.\n\n## Your First Query\n\n```sql\nSELECT * FROM users;\n```\n\nThis retrieves all columns from the users table.',
    '{"language": "sql", "files": [{"name": "query.sql", "content": "-- Select all users from the database\nSELECT * FROM users;\n\n-- TODO: Write a query to select only the name and email columns"}]}',
    '[{"id": "1", "type": "coding", "title": "Filter Users", "problemStatement": "Write a SQL query to select all users whose age is greater than 18.", "starterCode": "SELECT * FROM users WHERE -- your condition here", "testCases": []}]',
    ARRAY['sql', 'database', 'backend'],
    true, -- Free lesson
    true
  ),
  
  -- ============================================================================
  -- iOS TRACK LESSONS
  -- ============================================================================
  
  (
    swift_foundations_id,
    'ios',
    'swift-basics',
    'Swift Basics: Variables and Constants',
    'Learn the fundamentals of Swift: variables, constants, and basic data types.',
    1,
    30,
    'beginner',
    ARRAY['Declare variables with var', 'Use constants with let', 'Understand Swift type system'],
    E'# Swift Basics\n\n## Welcome to Swift\n\nSwift is a powerful, modern language for building iOS, macOS, and more.\n\n## Variables and Constants\n\n```swift\n// Variable (can change)\nvar score = 0\nscore = 10 // OK\n\n// Constant (cannot change)\nlet maxScore = 100\n// maxScore = 200 // Error!\n```\n\n## Type Safety\n\nSwift is type-safe - it checks types at compile time.',
    '{"language": "swift", "files": [{"name": "main.swift", "content": "// Declare a variable and constant\nvar playerName = \"Alice\"\nlet maxHealth = 100\nvar currentHealth = 100\n\nprint(\"\\(playerName) has \\(currentHealth)/\\(maxHealth) health\")\n\n// TODO: Create a function that reduces health"}]}',
    '[{"id": "1", "type": "coding", "title": "Calculate Sum", "problemStatement": "Write a Swift function that calculates the sum of two integers.", "starterCode": "func add(_ a: Int, _ b: Int) -> Int {\n  // Your code here\n}", "testCases": [{"input": "add(2, 3)", "expected": "5"}]}]',
    ARRAY['swift', 'basics', 'variables'],
    true, -- Free lesson
    true
  ),
  (
    swiftui_modern_id,
    'ios',
    'swiftui-intro',
    'SwiftUI Introduction: Building Your First View',
    'Create beautiful iOS interfaces with SwiftUI, Apple''s declarative UI framework.',
    1,
    40,
    'intermediate',
    ARRAY['Create SwiftUI views', 'Use basic modifiers', 'Understand declarative UI'],
    E'# SwiftUI Introduction\n\n## Declarative UI\n\nSwiftUI lets you describe what your UI should look like, not how to build it step-by-step.\n\n## Your First View\n\n```swift\nimport SwiftUI\n\nstruct ContentView: View {\n    var body: some View {\n        Text("Hello, SwiftUI!")\n            .font(.largeTitle)\n            .foregroundColor(.blue)\n    }\n}\n```',
    '{"language": "swift", "files": [{"name": "ContentView.swift", "content": "import SwiftUI\n\nstruct ContentView: View {\n    var body: some View {\n        VStack {\n            Text(\"Welcome to SwiftUI\")\n                .font(.title)\n            // TODO: Add more views here\n        }\n    }\n}\n\n#Preview {\n    ContentView()\n}"}]}',
    '[{"id": "1", "type": "coding", "title": "Profile View", "problemStatement": "Create a ProfileView that displays a name, title, and image.", "starterCode": "struct ProfileView: View {\n  var body: some View {\n    // Your code here\n  }\n}", "testCases": []}]',
    ARRAY['swiftui', 'ios', 'ui'],
    false, -- Premium lesson
    true
  );

END $$;

-- ============================================================================
-- UPDATE TRACK AND MODULE COUNTS
-- ============================================================================

-- Update track lesson counts
UPDATE public.tracks SET 
  total_lessons = (SELECT COUNT(*) FROM public.lessons WHERE track_id = tracks.id AND is_published = true)
WHERE id IN ('full-stack', 'ios');

-- Update module lesson counts
UPDATE public.modules SET
  total_lessons = (SELECT COUNT(*) FROM public.lessons WHERE module_id = modules.id AND is_published = true);

-- ============================================================================
-- VERIFY SEED DATA
-- ============================================================================

-- Check tracks
SELECT 'Tracks created:' AS status, COUNT(*) AS count FROM public.tracks;

-- Check modules
SELECT 'Modules created:' AS status, COUNT(*) AS count FROM public.modules;

-- Check lessons
SELECT 'Lessons created:' AS status, COUNT(*) AS count FROM public.lessons;

-- Check achievements
SELECT 'Achievements created:' AS status, COUNT(*) AS count FROM public.achievements;

-- Show lesson breakdown by track
SELECT 
  t.title AS track,
  COUNT(l.id) AS lesson_count,
  COUNT(l.id) FILTER (WHERE l.is_free = true) AS free_lessons
FROM public.tracks t
LEFT JOIN public.lessons l ON t.id = l.track_id
GROUP BY t.id, t.title
ORDER BY t.sequence;

-- ============================================================================
-- END OF SEED DATA
-- ============================================================================
