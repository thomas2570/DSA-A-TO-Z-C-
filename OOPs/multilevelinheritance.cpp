#include <iostream>
using namespace std;

class Animal {
public:
    void eat() {
        cout << "Eating..." << endl;
    }
};

class Dog : public Animal {  // Dog inherits from Animal
public:
    void bark() {
        cout << "Barking..." << endl;
    }
};

class Puppy : public Dog {  // Puppy inherits from Dog
public:
    void weep() {
        cout << "Weeping..." << endl;
    }
};

int main() {
    Puppy p;
    p.eat();   // Inherited from Animal (grandparent)
    p.bark();  // Inherited from Dog (parent)
    p.weep();  // Puppy's own method
    return 0;
}
