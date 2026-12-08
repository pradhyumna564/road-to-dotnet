-- Practice database used by every SQL topic page.
-- A small company: departments, employees (with managers), projects, customers and orders.
-- Deliberate gaps for join practice: Ravi has no department, the Research department has no employees,
-- Zoe has no orders, and order 9 belongs to a customer id that doesn't exist.

CREATE TABLE Departments (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  location TEXT
);
INSERT INTO Departments VALUES
 (1, 'Engineering', 'Bengaluru'),
 (2, 'Sales', 'Mumbai'),
 (3, 'HR', 'Pune'),
 (4, 'Research', 'Hyderabad');

CREATE TABLE Employees (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  dept_id INTEGER REFERENCES Departments(id),
  manager_id INTEGER REFERENCES Employees(id),
  salary INTEGER NOT NULL,
  hire_date TEXT NOT NULL,
  email TEXT
);
INSERT INTO Employees VALUES
 (1, 'Asha',   1, NULL, 250000, '2018-04-01', 'asha@corp.dev'),
 (2, 'Vikram', 1, 1,    180000, '2019-07-15', 'vikram@corp.dev'),
 (3, 'Neha',   1, 1,    165000, '2020-01-10', 'neha@corp.dev'),
 (4, 'Arjun',  1, 2,    120000, '2022-03-21', 'arjun@corp.dev'),
 (5, 'Priya',  2, 1,    150000, '2019-11-05', 'priya@corp.dev'),
 (6, 'Karan',  2, 5,     90000, '2023-02-14', 'karan@corp.dev'),
 (7, 'Meera',  2, 5,     95000, '2021-08-30', NULL),
 (8, 'Sana',   3, 1,    110000, '2020-06-18', 'sana@corp.dev'),
 (9, 'Rohit',  3, 8,     70000, '2024-01-08', 'rohit@corp.dev'),
 (10,'Ravi',   NULL, 1,  85000, '2024-05-20', 'ravi@corp.dev');

CREATE TABLE Projects (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  dept_id INTEGER REFERENCES Departments(id),
  budget INTEGER
);
INSERT INTO Projects VALUES
 (1, 'Payments API', 1, 500000),
 (2, 'Mobile App',   1, 350000),
 (3, 'CRM Rollout',  2, 200000),
 (4, 'Hiring Portal',3, 120000),
 (5, 'AI Pilot',     4, 800000);

CREATE TABLE EmployeeProjects (
  emp_id INTEGER REFERENCES Employees(id),
  project_id INTEGER REFERENCES Projects(id),
  role TEXT,
  PRIMARY KEY (emp_id, project_id)
);
INSERT INTO EmployeeProjects VALUES
 (2, 1, 'Lead'), (3, 1, 'Developer'), (4, 1, 'Developer'),
 (3, 2, 'Lead'), (4, 2, 'Developer'),
 (5, 3, 'Lead'), (6, 3, 'Analyst'),
 (8, 4, 'Lead'), (9, 4, 'Recruiter'), (2, 4, 'Advisor');

CREATE TABLE Customers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  city TEXT,
  referred_by INTEGER REFERENCES Customers(id)
);
INSERT INTO Customers VALUES
 (1, 'Acme Ltd',     'Mumbai',    NULL),
 (2, 'Globex',       'Pune',      1),
 (3, 'Initech',      'Bengaluru', 1),
 (4, 'Umbrella',     'Delhi',     2),
 (5, 'Zoe Traders',  'Chennai',   NULL);

CREATE TABLE Orders (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER,
  order_date TEXT NOT NULL,
  amount INTEGER NOT NULL,
  status TEXT NOT NULL
);
INSERT INTO Orders VALUES
 (1, 1, '2026-01-05', 12000, 'Delivered'),
 (2, 1, '2026-02-11',  8000, 'Delivered'),
 (3, 2, '2026-02-15', 15000, 'Shipped'),
 (4, 3, '2026-03-01',  4000, 'Cancelled'),
 (5, 3, '2026-03-09', 22000, 'Delivered'),
 (6, 4, '2026-03-20',  6000, 'Pending'),
 (7, 1, '2026-04-02', 18000, 'Delivered'),
 (8, 2, '2026-04-18',  3000, 'Delivered'),
 (9, 99,'2026-04-25',  5000, 'Pending');
