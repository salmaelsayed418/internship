# Copyright (c) 2026, salma and contributors
# For license information, please see license.txt

import frappe
from frappe.utils import getdate ,nowdate
from frappe.model.document import Document


class Plan(Document):
    def before_save(self):
        self.total()
        self.net_total()

    def total(self):
        cmp_qt = 0
        cmp_amount = 0 
        for x in self.item: 
            cmp_qt += x.quantity
            cmp_amount += x.total
        self.total_quantity = cmp_qt
        self.total_amount = cmp_amount

    def net_total(self) : 
        if self.deduction == 0 and self.total_amount:
            self.net_total = self.total_amount
        elif self.total_amount and self.deduction  : 
            self.net_total = self.total_amount - self.deduction 
        
    def validate(self): #"Est-ce que les données de mon document sont valides ?"
        #on vérifie une règle.
        if self.deduction and self.total_amount : 
            if self.deduction > self.total_amount : 
                frappe.throw("The deduction is too high ") # Python Frappe, tu peux lever une exception 
                # frappe.throw dit a Frappe qu'il y a une erreur et qu'il faut arreter le processus 
                # Donc le document ne sera pas sauvegardé
         

    def on_submit(self):#Quand mon Plan est soumis, je crée automatiquement un Material Request à partir des items du Plan.
        self.mr()

    def mr(self): 
            doc = frappe.new_doc("Material Request")
            doc.transaction_date = nowdate() #champs obligatoire 
            doc.material_request_type = "Purchase" #champs obligatoire 
            for x in self.item :  # ici x est une ligne 
                doc.append("items",{
                    "item_code":x.item , 
                    "qty" :x.quantity ,
                    "rate" : x.rate,
                    "schedule_date" : nowdate()
                })
            doc.insert()
            frappe.msgprint("A materiel request has been created")

@frappe.whitelist() # Rend la fonction accessible depuis le JavaScript avec frappe.call()
def average(name): # pas plan_item
    plan = frappe.get_doc("Plan", name) 
    item = 0 
    somme = 0 
    for x in plan.item : 
        item = item+ 1 
        somme = somme + x.rate 
    moy = somme / item 
    return moy 

@frappe.whitelist()
def highest_price(name) : 
    doc = frappe.get_doc("Plan", name)
    l=[]
    for x in doc.item : 
        l.append(x.total)
    tot = max(l) # dans max on peut prendre que une liste 
    return tot 



@frappe.whitelist()
def apply_discount(name, discount, item, start_date, end_date):
    discount = float(discount)
    doc = frappe.get_doc("Plan", name)
    today = frappe.utils.nowdate()

    for row in doc.item:
        if row.item == item:
            if not row.original_rate:
                row.original_rate = row.rate
                #Si original_rate est vide, on sauvegarde le prix actuel comme prix de base
            row.discount = discount
            row.discount_start_date = start_date
            row.discount_end_date = end_date

            if row.discount_start_date <= today <= row.discount_end_date:
                row.rate = row.original_rate * (1 - discount / 100)

            elif today > row.discount_end_date:
                row.rate = row.original_rate

            row.total = row.quantity * row.rate

    doc.save()


def check_expired_discounts():
    today = frappe.utils.nowdate()
    docs = frappe.get_all( 
        "Plan Item",
        filters={
            "discount_end_date": ["<=", today]
        },
        fields=["name","quantity","original_rate"]
    )
    for row in docs: # on regard chaque plan 
        total = row.quantity * row.original_rate
        frappe.db.set_value("Plan Item",row.name,"total",total)
    

def check_expired_discounts () : 
    today =frappe.utils.nowdate()
    docs=frappe.get_all("Plan Item", filters={"discount_end_date": ["<=", today]}, 
                        fields=["name","quantity","original_rate"]
    )
    for row in docs : 
        today = row.original_rate * row.quantity
        frappe.db.set_value("Plan Item", row.name, "total", total)





@frappe.whitelist()
def all_plans(): 
        doc = frappe.new_doc("All Plans")
        plans = frappe.get_all("Plan", fields=["name", "total_amount"])
        for x in plans : 
            doc.append("all_plans",{
                "total_amount" :x.total_amount,
                "plans" : x.name,
            })
        return doc 
