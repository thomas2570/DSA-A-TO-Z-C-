#include <iostream> // Provides input and output functions such as cout.
using namespace std; // Allows use of names such as cout directly.

// Multiple inheritance is a type of inheritance in which one derived class
// inherits properties and member functions from more than one base class.

// Base class representing walking behavior.
class Walker
{
public:
    // Public function inherited by Duck.
    void walk()
    {
        cout << "Walking..." << endl; // Displays walking behavior.
    }
};

// Base class representing swimming behavior.
class Swimmer
{
public:
    // Public function inherited by Duck.
    void swim()
    {
        cout << "Swimming..." << endl; // Displays swimming behavior.
    }
};

// Derived class inherits public members from both Walker and Swimmer.
class Duck : public Walker, public Swimmer
{
public:
    // Member function specific to Duck.
    void quack()
    {
        cout << "Quacking..." << endl; // Displays duck behavior.
    }
};

int main()
{
    Duck d; // Creates a Duck object.

    d.walk();  // Calls the walk function inherited from Walker.
    d.swim();  // Calls the swim function inherited from Swimmer.
    d.quack(); // Calls the own function of the Duck class.

    return 0; // Indicates successful program execution.
}
