import frappe
from frappe.utils import getdate ,nowdate

def function_project( doc, method ) : 
    counter = 0 
    skip = 0 
    for manager in doc.users :
        if manager.hide_timesheets == 1 :
            skip +=1
            continue 
        else : 
                 
                new_dailly_task = frappe.new_doc("dailly task")
                # nouvelle dailly task vide 
                new_dailly_task.manager = manager.user
                # on remplit le champs du manager avec le user
                new_dailly_task.date_from = doc.expected_start_date
                new_dailly_task.date_to = doc.expected_end_date
                new_dailly_task.project =doc.name
                new_dailly_task.insert()
                manager.hide_timesheets = 1
                counter+=1 


            # on enregistre 
    frappe.msgprint(f"number of daily task created {counter} and number of skip because it's already have to do task {skip} ")
        # on fait sortir le mess 


from frappe.utils import nowdate

import frappe
import json

@frappe.whitelist() # Rend la fonction accessible depuis le JavaScript avec frappe.call()
def function_materiel_req(items):

    items = json.loads(items)
    # Le JavaScript envoie les données au format JSON (texte). json.loads() 
        # les transforme en une liste Python que l'on peut parcourir

    dn = frappe.new_doc("Delivery Note")

    # Date du Delivery Note
    if items: #Si la liste items n'est pas vide, alors on continue
        dn.posting_date = items[0].get("schedule_date") #On met dans la date (posting_date) du Delivery Note 
                                                    #la schedule_date du premier article du Material Request

    # Remplissage des items en partant du principe que x est un dictionnaire ca a ete def 
    # avant quand on a ecrit items = json.loads(items) ainsi Le JSON envoyé par JavaScript devient
    # une liste Python contenant des dictionnaires.
    
    for x in items: 
        dn.append("items", {

# ON RECUP TOUTES LES INFO NECESSAIRE 
             # Tout ici c'est un dictionnaire Py Chaque clé ("item_code", "qty", etc.) 
             # correspond à un nom de champ du Delivery Note, et la valeur est celle récupérée 
             # depuis le Material Request. Frappe utilise ces clés pour remplir automatiquement 
             # les champs du nouveau document.
            "item_code": x.get("item_code"),
            "item_name": x.get("item_name"),
            "qty": x.get("qty"),
            "uom": x.get("uom"),
            "warehouse": x.get("warehouse"),
            "schedule_date": x.get("schedule_date")
        })

    return dn.as_dict()


def purchase_order_on_submit(doc, method): 
     site = frappe.new_doc("Construction Site")
     site.site_name = doc.name
     site.amount_spent = doc.grand_total
     site.insert()
     frappe.msgprint("The amount spent has been upload")
     
     