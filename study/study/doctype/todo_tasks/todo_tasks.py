# Copyright (c) 2026, salma and contributors
# For license information, please see license.txt

import frappe
from frappe.model.document import Document


class Todotasks(Document):
	def on_submit(self): 
		doc = frappe.new_doc("Material Request")
		doc.item_code = self.item
		doc.item_name = self.item 
		doc.rate = self.rate 
		doc.qty = self.quantity
		doc.insert()
		    
	def before_submit(self):
		self.functionsss()
	def before_save(self): 
		self.function()
		self.confirmation_date = frappe.utils.today()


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

