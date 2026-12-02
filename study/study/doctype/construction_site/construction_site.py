# Copyright (c) 2026, salma and contributors
# For license information, please see license.txt

import frappe
from frappe.model.document import Document


class ConstructionSite(Document):
	# avant la sauvegarde.
	def before_save(self):
		if self.budget is not None and self.amount_spent is not None: #car quand on cree une constrction 
			#site a partir de purchase order ces ch
			#crt champs sont vides et du coup on ne peut pas faire les calculs se qui conduit a une erreur 
			self.remaining_budget = self.budget - self.amount_spent
		if self.amount_spent is not None and self.amount_spent < 0:
			frappe.throw("Amount spent cannot be negative !")
		if self.budget is not None and self.budget < 0:
			frappe.throw("The budget cannot be negative !")


		if self.completed_tasks is not None and self.total_tasks is not None:
			if self.completed_tasks >= 0 and self.total_tasks > 0:
				print("Error")

			if self.completed_tasks <= self.total_tasks:
				self.completion_percentage = (
					self.completed_tasks / self.total_tasks
				) * 100
			
		#if self.expecting_date < self.start_date : 
		#	frappe.throw("Dates are invalid")

		#if self.completed_tasks >= 0 and self.total_tasks > 0 : 
		#	print("Error")
		#if self.completed_tasks <= self.total_tasks :
		#	self.completion_percentage = (self.completed_tasks / self.total_tasks ) *100 
		
@frappe.whitelist()
def calculate_completion(name):
	doc = frappe.get_doc("Construction Site" , name )
	res = (doc.amount_spent / doc.budget) * 100
	return res

@frappe.whitelist()
def new_expense(name, new_expense):
    doc = frappe.get_doc("Construction Site", name)
    new_expense = float(new_expense)
	# de base new_expense → str 
	# doc.amount_spent → float
	# calcul impossible entre les 2
    doc.amount_spent = doc.amount_spent + new_expense
    doc.remaining_budget = doc.budget - doc.amount_spent
    #doc.new_expense = 0
    doc.save()


@frappe.whitelist()
def check_site_risk(name):
	risk = 0 
	doc = frappe.get_doc("Construction Site", name)
	if doc.amount_spent > doc.budget : 
		risk = risk + 1 
	if doc.expecting_date <  frappe.utils.getdate(frappe.utils.nowdate()):
		# car Python ne peut pas faire : date < "2026-08-16" 
		risk = risk + 1 
	if doc.completion_percentage < 50:
		risk += 1

	if risk == 1:
		risk_score = "LOW"
	elif risk == 2:
		risk_score = "MEDIUM"
	elif risk == 3:
		risk_score = "HIGH"
	else : 
		risk_score = "Under control"


	return risk_score

#@frappe.whitelist()
#def all_plans(): 
#        doc = frappe.new_doc("All Plans")
#        plans = frappe.get_all("Purchase Order", fields=["name", "grand_total"])
#        for x in plans : 
#            doc.append("all_plans",{
#                "total_amount" :x.grand_total,
#                "plans" : x.name,
#            })
#
#         return doc 
