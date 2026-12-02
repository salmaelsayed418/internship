# Copyright (c) 2026, salma and contributors
# For license information, please see license.txt

import frappe
from frappe.model.document import Document
 


class daillytask(Document):
    def before_save(self):
        self.count_tasks()
        

    def on_submit(self):
        number= 0
        for x in self.tasks :
            doc = frappe.new_doc("Todo tasks")
            doc.task = self.name
            doc.user = x.user
            doc.text  = x.text_juqy
            doc.counter = x.counter
            number +=1
            doc.manager = self.manager 
            doc.insert()
        frappe.msgprint(f"{number} todo tasks created .....")

    def count_tasks(self):
        
        for x in self.tasks :
            x.counter = frappe.db.count(
            "Tasks Table",
            filters={"user": x.user}
        )

   
