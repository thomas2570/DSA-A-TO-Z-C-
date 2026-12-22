#include <iostream> // Input/output ke liye.
#include <string> // string class ke liye.
using namespace std;

// Copy constructor ka simple example.
class Student
{
private:
    string name; // Student ka naam.
    int rollNumber; // Student ka roll number.

public:
    // Parameterized constructor.
    Student(string studentName, int studentRoll)
        : name(studentName), rollNumber(studentRoll)
    {
    }

    // Copy constructor.
    // & ka matlab hai original object ko reference se receive karna.
    // const ka matlab hai original object ko modify nahi karenge.
    Student(const Student &original)
        : name(original.name), rollNumber(original.rollNumber)
    {
        cout << "Copy constructor called\n";
    }

    // Naye object ka data display karne ke liye function.
    void display() const
    {
        cout << "Name: " << name
             << ", Roll Number: " << rollNumber << "\n";
    }
};

int main()
{
    // Parameterized constructor call hoga.
    Student student1("Rahul", 101);

    // student1 ki copy banegi.
    // Isse copy constructor call hoga.
    Student student2 = student1;

    cout << "\nStudent 1: ";
    student1.display();

    cout << "Student 2: ";
    student2.display();

    return 0;
}