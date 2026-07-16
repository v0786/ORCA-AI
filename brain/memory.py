import json
from pathlib import Path


class Memory:

    def __init__(self):

        self.file = Path("memory/memory.json")

        self.data = self.load()

    def load(self):

        with open(self.file,"r") as f:
            return json.load(f)

    def save(self):

        with open(self.file,"w") as f:
            json.dump(self.data,f,indent=4)

    def remember_restaurant(self,name):

        self.data["restaurant"]["name"]=name

        self.save()

    def restaurant_name(self):

        return self.data["restaurant"]["name"]