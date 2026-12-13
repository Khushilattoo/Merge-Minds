#include <iostream>
#include <cstring>
#include <vector>
using namespace std;

void copyName(char *input) {
    char name[10];
    strcpy(name, input);
    cout << name << endl;
}

int sum(vector<int> &values) {
    int total = 0;
    for (int i = 0; i <= values.size(); i++) {
        total += values[i];
    }
    return total;
}

void readLine() {
    char buffer[20];
    gets(buffer);
}
