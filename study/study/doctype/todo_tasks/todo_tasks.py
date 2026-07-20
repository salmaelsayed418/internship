# Copyright (c) 2026, salma and contributors
# For license information, please see license.txt

import frappe
from frappe.model.document import Document


class Todotasks(Document):
		    
	def before_submit(self):
		self.functionsss()
	def before_save(self): 
		self.function()


	def functionsss(self):
		##value = frappe.db.get_value("Tasks Table", {"parent" :self.task, "user":self.user },"counter") 
			##if value > 0 : 
			##value = value - 1
			##self.counter = value 
			##frappe.db.set_value("Tasks Table", {"parent" :self.task, "user":self.user },"counter",value)
		
		
		filters = {
			"parent": self.task,
			"user": self.user
		}

		counter = frappe.db.get_value(
			"Tasks Table",
			filters,
			"counter"
		)

		if counter and counter > 0:
			new_counter = counter - 1
			self.counter = new_counter

			frappe.db.set_value(
				"Tasks Table",
				filters,
				"counter",
				new_counter
			)

	
	def function(self):
		frappe.db.set_value("Tasks Table", {"parent" :self.task, "user":self.user },"feedback", self.feedback)

