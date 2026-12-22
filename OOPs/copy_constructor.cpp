#include <iostream>
#include <string>

using namespace std;

// ------------------------------------------------------------
// 1. Simple Copy Constructor
// ------------------------------------------------------------
class Student
{
private:
    string name;
    int rollNumber;

public:
    // Parameterized constructor.
    Student(string studentName, int studentRoll)
        : name(studentName), rollNumber(studentRoll)
    {
    }

    // Copy constructor.
    // const reference original object ko change hone se bachati hai.
    Student(const Student &original)
        : name(original.name), rollNumber(original.rollNumber)
    {
        cout << "Copy constructor called\n";
    }

    void display() const
    {
        cout << "Name: " << name
             << ", Roll Number: " << rollNumber << "\n";
    }
};

// ------------------------------------------------------------
// 2. Shallow Copy
// ------------------------------------------------------------
class ShallowCopy
{
private:
    int *marks; // Pointer original heap memory ko point karta hai.
    bool isOriginal; // Sirf original object memory ko delete karega.

public:
    // Constructor: nayi memory allocate karta hai.
    ShallowCopy(int value)
        : isOriginal(true)
    {
        marks = new int(value);
    }

    // Shallow copy constructor:
    // Pointer ka address copy hota hai, nayi memory allocate nahi hoti.
    ShallowCopy(const ShallowCopy &original)
        : marks(original.marks), isOriginal(false)
    {
        cout << "Shallow copy constructor called\n";
    }

    // Pointer ki value change karta hai.
    void setMarks(int value)
    {
        *marks = value;
    }

    void display() const
    {
        cout << "Marks: " << *marks
             << ", Address: " << marks << "\n";
    }

    // IsOriginal false hai to copy object memory delete nahi karega.
    ~ShallowCopy()
    {
        if (isOriginal)
        {
            delete marks;
        }
    }
};

// ------------------------------------------------------------
// 3. Deep Copy
// ------------------------------------------------------------
class DeepCopy
{
private:
    int *marks; // Har object apni separate memory rakhega.

public:
    // Constructor: nayi memory allocate karta hai.
    DeepCopy(int value)
    {
        marks = new int(value);
    }

    // Deep copy constructor:
    // Original ki memory ke liye nayi memory allocate hoti hai.
    DeepCopy(const DeepCopy &original)
    {
        marks = new int(*original.marks);
        cout << "Deep copy constructor called\n";
    }

    // Pointer ki value change karta hai.
    void setMarks(int value)
    {
        *marks = value;
    }

    void display() const
    {
        cout << "Marks: " << *marks
             << ", Address: " << marks << "\n";
    }

    // Har object allocated memory ko delete karega.
    ~DeepCopy()
    {
        delete marks;
    }
};

int main()
{
    cout << "=== Simple Copy Constructor ===\n";

    Student student1("Rahul", 101);
    Student student2 = student1;

    cout << "Student 1: ";
    student1.display();

    cout << "Student 2: ";
    student2.display();

    cout << "\n=== Shallow Copy ===\n";

    ShallowCopy shallow1(85);
    ShallowCopy shallow2 = shallow1;

    cout << "Before change:\n";
    shallow1.display();
    shallow2.display();

    shallow2.setMarks(95);

    cout << "After changing shallow2:\n";
    shallow1.display();
    shallow2.display();

    cout << "\n=== Deep Copy ===\n";

    DeepCopy deep1(85);
    DeepCopy deep2 = deep1;

    cout << "Before change:\n";
    deep1.display();
    deep2.display();

    deep2.setMarks(95);

    cout << "After changing deep2:\n";
    deep1.display();
    deep2.display();

    return 0;
}
