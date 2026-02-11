# FE

    logins to sent https req to backend

# BE

    hash password and send back data

required user fields
_ username
_ blog details {
blog post number
array of posts}
followers - maybe do as linked list simular to PRalg

linked list of posts {
userName
number of posts
{
body
title
images
likes
dislikes
prevpost (metric)
nextpost (metric)
}
}
logic most recent links down to least recent
additional link with likescount linking from most to least

All users {
user{
follows {
user[]
}
}
}

Board { // in essance what this needs is matrix of grid vals that will each be assigned to an image or block of text.
coordinates or grid values =>
image[]
text[]
}
