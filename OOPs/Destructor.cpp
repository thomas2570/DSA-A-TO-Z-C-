#include <iostream>
#include <string>

using namespace std;

// Destructor is a special member function that runs automatically
// when an object is destroyed. It is mainly used to release resources
// such as dynamically allocated memory.
class Student
{
private:
    string name;
    int *marks;

public:
    // Constructor
    Student(string studentName, int studentMarks)
    {
        name = studentName;
        marks = new int(studentMarks);
        cout << "Constructor called for " << name << "\n";
    }

    // Destructor
    // Name: ~ followed by the class name
    // It has no return type and cannot take arguments
    ~Student()
    {
        delete marks; // Release dynamically allocated memory
        cout << "Destructor called for " << name << "\n";
    }

    void display() const
    {
        cout << "Name: " << name << ", Marks: " << *marks << "\n";
    }
};

int main()
{
    {
        Student student("Rahul", 95);
        student.display();
    } // student is destroyed here, so destructor is called automatically

    cout << "Object scope has ended.\n";
    return 0;
}