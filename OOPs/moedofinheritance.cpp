#include <iostream>

using namespace std;

// Modes of inheritance:
// 1. Public inheritance
// 2. Protected inheritance
// 3. Private inheritance

class Base
{
public:
    int publicValue;

protected:
    int protectedValue;

private:
    int privateValue;

public:
    Base(int publicData, int protectedData, int privateData)
        : publicValue(publicData),
          protectedValue(protectedData),
          privateValue(privateData)
    {
    }

    void setPrivateValue(int value)
    {
        privateValue = value;
    }

    int getPrivateValue() const
    {
        return privateValue;
    }
};

// Public inheritance:
// public members remain public
// protected members remain protected
// private members remain inaccessible directly
class PublicDerived : public Base
{
public:
    PublicDerived(int publicData, int protectedData, int privateData)
        : Base(publicData, protectedData, privateData)
    {
    }

    void display() const
    {
        cout << "Public inheritance:\n";
        cout << "publicValue: " << publicValue << "\n";
        cout << "protectedValue: " << protectedValue << "\n";
        cout << "privateValue through base function: " << getPrivateValue() << "\n";
    }
};

// Protected inheritance:
// public and protected members become protected in the derived class
class ProtectedDerived : protected Base
{
public:
    ProtectedDerived(int publicData, int protectedData, int privateData)
        : Base(publicData, protectedData, privateData)
    {
    }

    void display() const
    {
        cout << "\nProtected inheritance:\n";
        cout << "publicValue: " << publicValue << "\n";
        cout << "protectedValue: " << protectedValue << "\n";
        cout << "privateValue through base function: " << getPrivateValue() << "\n";
    }
};

// Private inheritance:
// public and protected members become private in the derived class
class PrivateDerived : private Base
{
public:
    PrivateDerived(int publicData, int protectedData, int privateData)
        : Base(publicData, protectedData, privateData)
    {
    }

    void display() const
    {
        cout << "\nPrivate inheritance:\n";
        cout << "publicValue: " << publicValue << "\n";
        cout << "protectedValue: " << protectedValue << "\n";
        cout << "privateValue through base function: " << getPrivateValue() << "\n";
    }
};

int main()
{
    PublicDerived publicObject(10, 20, 30);
    publicObject.display();

    // Base::publicValue remains public here.
    cout << "Outside publicObject, publicValue: "
         << publicObject.publicValue << "\n";

    ProtectedDerived protectedObject(11, 21, 31);
    protectedObject.display();

    PrivateDerived privateObject(12, 22, 32);
    privateObject.display();

    return 0;
}