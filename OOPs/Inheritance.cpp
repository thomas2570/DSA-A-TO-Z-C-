#include <iostream>
#include <string>

using namespace std;

// Inheritance means passing the properties and member functions of a base
// class to a derived class.

// The derived class can reuse all accessible methods and behavior of the
// base class.

// Example: A child may inherit a house owned by the parent.

// Base class
class Person
{
protected:
    string name;
    int age;

public:
    Person(string personName, int personAge)
        : name(personName), age(personAge)
    {
    }

    void displayPerson() const
    {
        cout << "Name: " << name << "\n";
        cout << "Age: " << age << "\n";
    }
};

// Derived class
// Student inherits the properties and functions of Person.
class Student : public Person
{
private:
    int rollNumber;

public:
    Student(string studentName, int studentAge, int studentRollNumber)
        : Person(studentName, studentAge), rollNumber(studentRollNumber)
    {
    }

    void displayStudent() const
    {
        displayPerson(); // Inherited function
        cout << "Roll Number: " << rollNumber << "\n";
    }
};

int main()
{
    Student student("Rahul", 20, 101);
    student.displayStudent();

    return 0;
}

