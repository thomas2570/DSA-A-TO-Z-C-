#include<iostream>
using namespace std;

class student {
   // properties
 private:
   string name;
   public:
   float cgpa;

   // methods

   void getPercentage(){
    cout << (cgpa * 10) << "% \n";
   };

   class user{
    int id;
    string username;
    string password;
    string bio;
   }
   void editBio(string newBio) {
    bio = newBio;
   }

};

int main(){
    student s1; // object
    s1.cgpa = 9.0

    cout << sizeof(s1) << endl;
    return 0;
}