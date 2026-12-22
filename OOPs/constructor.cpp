#include <iostream> // Provides input and output functions such as cout.
#include <string>   // Provides the string class.

using namespace std; // Allows use of names such as string and cout directly.

// This class represents a student.
class Student
{
private:
    // Private data members can be accessed only by class member functions.
    string name; // Stores the student's name.
    int rollNumber; // Stores the student's roll number.

public:
    // Default constructor: called when no arguments are passed.
    Student()
        : name("Unknown"), rollNumber(0) // Initializes members using an initializer list.
    {
        // This message confirms that the default constructor was called.
        cout << "Default constructor called.\n";
    }

    // Parameterized constructor: called when name and roll number are provided.
    Student(const string &studentName, int studentRollNumber)
        : name(studentName), rollNumber(studentRollNumber) // Copies arguments into data members.
    {
        // This message confirms that the parameterized constructor was called.
        cout << "Parameterized constructor called.\n";
    }

    // Copy constructor: creates a new object by copying another object.
    Student(const Student &other)
        : name(other.name), rollNumber(other.rollNumber) // Copies private members from other.
    {
        // This message confirms that the copy constructor was called.
        cout << "Copy constructor called.\n";
    }

    // Destructor: called automatically when an object goes out of scope.
    ~Student()
    {
        // This message confirms that the destructor was called.
        cout << "Destructor called for " << name << ".\n";
    }

    // Public function used to display the object's data.
    void display() const
    {
        cout << "Name: " << name << ", Roll Number: " << rollNumber << "\n";
    }
};

int main()
{
    // Calls the default constructor and sets name to "Unknown" and roll number to 0.
    Student student1;

    // Calls the parameterized constructor with name "Rahul" and roll number 101.
    Student student2("Rahul", 101);

    // Calls the copy constructor by copying student2 into student3.
    Student student3 = student2;

    // Displays data of each object.
    cout << "\nStudent 1 details:\n";
    student1.display();

    cout << "\nStudent 2 details:\n";
    student2.display();

    cout << "\nStudent 3 details:\n";
    student3.display();

    // The program ends successfully.
    return 0;
}